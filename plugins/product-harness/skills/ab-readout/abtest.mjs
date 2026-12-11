#!/usr/bin/env node
// abtest.mjs — the arithmetic of an A/B test on a conversion rate, so no model does it by hand.
// Zero dependencies, so it travels with the skill folder.
// Run: node <skill-folder>/abtest.mjs --control 500/10000 --variant 560/10050 [--split 50/50] [--min-effect 0.5]
//   counts are conversions/visitors; --min-effect is the smallest difference worth acting on, in points.
// Exit 0 computed, 1 invalid input, 2 not verified: the split is broken or the counts are too small to test.

const Z_95 = 1.959964;
const SRM_ALPHA = 0.001;
const MIN_CELL = 5;

// Abramowitz and Stegun 7.1.26; absolute error below 1.5e-7, far under the three decimals printed.
function erf(x) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const value = 1 - poly * Math.exp(-x * x);
  return x >= 0 ? value : -value;
}
const twoSidedP = (z) => 1 - erf(Math.abs(z) / Math.SQRT2);

function parseArm(text, name) {
  const match = (text ?? '').match(/^(\d+)\/(\d+)$/);
  if (!match) throw new Error(`--${name} expects conversions/visitors, for example 500/10000`);
  const [conversions, visitors] = [Number(match[1]), Number(match[2])];
  if (visitors === 0 || conversions > visitors) throw new Error(`--${name} has more conversions than visitors`);
  return { conversions, visitors, rate: conversions / visitors };
}

function parseSplit(text) {
  const match = text.match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  const shares = match ? [Number(match[1]), Number(match[2])] : [0, 0];
  if (Math.abs(shares[0] + shares[1] - 100) > 1e-9 || shares[0] === 0 || shares[1] === 0) {
    throw new Error('--split expects two shares that add up to 100, for example 50/50');
  }
  return Number(match[1]) / 100;
}

function parseArgs(argv) {
  const raw = { split: '50/50' };
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index]?.replace(/^--/, '');
    if (!['control', 'variant', 'split', 'min-effect'].includes(key)) throw new Error(`unknown argument: ${argv[index]}`);
    raw[key] = argv[index + 1];
  }
  const minEffect = raw['min-effect'] === undefined ? null : Number(raw['min-effect']);
  if (minEffect !== null && !(minEffect > 0)) throw new Error('--min-effect expects a positive number of points');
  return {
    control: parseArm(raw.control, 'control'),
    variant: parseArm(raw.variant, 'variant'),
    split: raw.split,
    controlShare: parseSplit(raw.split),
    minEffect,
  };
}

const percent = (value) => `${(value * 100).toFixed(2)}%`;
const signed = (value, digits) => `${value >= 0 ? '+' : '-'}${Math.abs(value).toFixed(digits)}`;

function reading(low, high, minEffect) {
  if (low > 0) return 'variant ahead';
  if (high < 0) return 'variant behind';
  if (minEffect !== null && high < minEffect && low > -minEffect) return `no effect of ${minEffect} points or more`;
  if (minEffect !== null) return `undecided: the interval holds both zero and a difference of ${minEffect} points`;
  return 'undecided: the interval includes zero';
}

function main() {
  const { control, variant, split, controlShare, minEffect } = parseArgs(process.argv.slice(2));
  const total = control.visitors + variant.visitors;
  const expected = [total * controlShare, total * (1 - controlShare)];
  const chi =
    (control.visitors - expected[0]) ** 2 / expected[0] + (variant.visitors - expected[1]) ** 2 / expected[1];
  const observed = `${((control.visitors / total) * 100).toFixed(1)}/${((variant.visitors / total) * 100).toFixed(1)}`;

  console.log(`control  ${percent(control.rate)} (${control.conversions}/${control.visitors})`);
  console.log(`variant  ${percent(variant.rate)} (${variant.conversions}/${variant.visitors})`);
  if (twoSidedP(Math.sqrt(chi)) < SRM_ALPHA) {
    console.log(`NOT VERIFIED sample ratio mismatch: ${split} expected, ${observed} observed. Find out why before reading any result.`);
    return 2;
  }
  const cells = [control, variant].flatMap((arm) => [arm.conversions, arm.visitors - arm.conversions]);
  if (Math.min(...cells) < MIN_CELL) {
    console.log(`NOT VERIFIED too few conversions or non-conversions in one arm (under ${MIN_CELL}) for this test.`);
    return 2;
  }

  const diff = variant.rate - control.rate;
  const pooled = (control.conversions + variant.conversions) / total;
  const z = diff / Math.sqrt(pooled * (1 - pooled) * (1 / control.visitors + 1 / variant.visitors));
  const error = Math.sqrt(
    (control.rate * (1 - control.rate)) / control.visitors + (variant.rate * (1 - variant.rate)) / variant.visitors,
  );
  const [low, high] = [(diff - Z_95 * error) * 100, (diff + Z_95 * error) * 100];
  console.log(`lift     ${signed((diff / control.rate) * 100, 1)}% relative, ${signed(diff * 100, 2)} points`);
  console.log(`95% CI   ${signed(low, 2)} to ${signed(high, 2)} points`);
  console.log(`p-value  ${twoSidedP(z).toFixed(3)} (two-sided z-test)`);
  console.log(`split    ${split} expected, ${observed} observed`);
  console.log(`reading  ${reading(low, high, minEffect)}`);
  return 0;
}

try {
  process.exitCode = main();
} catch (error) {
  console.log(`FAIL ${error.message}`);
  process.exitCode = 1;
}
