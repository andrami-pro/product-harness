import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, skill } from './helpers.mjs';

const ABTEST = skill('ab-readout', 'abtest.mjs');
const abtest = (...args) => run(ABTEST, args);

test('it prints rates, lift, interval and p-value', () => {
  const { code, out } = abtest('--control', '500/10000', '--variant', '560/10050');
  assert.equal(code, 0, out);
  assert.match(out, /control\s+5\.00% \(500\/10000\)/);
  assert.match(out, /variant\s+5\.57% \(560\/10050\)/);
  assert.match(out, /lift\s+\+11\.4% relative, \+0\.57 points/);
  assert.match(out, /95% CI\s+-0\.05 to \+1\.19 points/);
  assert.match(out, /p-value\s+0\.070/);
  assert.match(out, /reading\s+undecided/);
});

test('an interval above zero reads as variant ahead', () => {
  const { code, out } = abtest('--control', '500/10000', '--variant', '600/10000');
  assert.equal(code, 0, out);
  assert.match(out, /95% CI\s+\+0\.37 to \+1\.63 points/);
  assert.match(out, /p-value\s+0\.002/);
  assert.match(out, /reading\s+variant ahead/);
});

test('an interval below zero reads as variant behind', () => {
  const { out } = abtest('--control', '600/10000', '--variant', '500/10000');
  assert.match(out, /reading\s+variant behind/);
});

test('with a minimum effect, an interval inside it reads as no effect that size', () => {
  const { code, out } = abtest('--control', '5000/100000', '--variant', '5010/100000', '--min-effect', '0.5');
  assert.equal(code, 0, out);
  assert.match(out, /reading\s+no effect of 0\.5 points or more/);
});

test('with a minimum effect, an interval that reaches it stays undecided', () => {
  const { out } = abtest('--control', '500/10000', '--variant', '560/10050', '--min-effect', '0.5');
  assert.match(out, /reading\s+undecided/);
});

test('a sample ratio mismatch is not verified', () => {
  const { code, out } = abtest('--control', '500/10000', '--variant', '560/10600');
  assert.equal(code, 2, out);
  assert.match(out, /NOT VERIFIED sample ratio mismatch/);
});

test('an uneven split that was planned passes', () => {
  const { code, out } = abtest('--control', '450/9000', '--variant', '60/1000', '--split', '90/10');
  assert.equal(code, 0, out);
  assert.match(out, /split\s+90\/10 expected/);
});

test('too few conversions for the test is not verified', () => {
  const { code, out } = abtest('--control', '2/40', '--variant', '4/40');
  assert.equal(code, 2, out);
  assert.match(out, /NOT VERIFIED too few/);
});

for (const [name, args] of [
  ['a missing arm', ['--control', '500/10000']],
  ['more conversions than visitors', ['--control', '500/100', '--variant', '5/100']],
  ['text instead of counts', ['--control', 'many', '--variant', '5/100']],
  ['a split that does not add up to 100', ['--control', '5/100', '--variant', '5/100', '--split', '60/60']],
]) {
  test(`${name} fails`, () => {
    const { code, out } = abtest(...args);
    assert.equal(code, 1, out);
    assert.match(out, /FAIL/);
  });
}
