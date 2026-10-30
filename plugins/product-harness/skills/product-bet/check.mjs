#!/usr/bin/env node
// check.mjs — the gate for product bets. Zero dependencies, so it travels with the skill folder.
// Run from the repo root: node <skill-folder>/check.mjs [bets-dir] [--today YYYY-MM-DD] [--root dir]
// Exit 0 pass, 1 fail, 2 not verified. The worst state wins; warnings never change the exit code.
// A missed bet passes. The only way to fail a bet after the fact is silence: overdue with no Actual.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const STATUSES = ['draft', 'approved'];
const REQUIRED = ['Status', 'Owner', 'Reversible', 'Metric', 'Source', 'If missed', 'Target', 'Check on'];
const MAX_HORIZON_DAYS = 180;
const MAX_VOID_SHARE = 1 / 3;
const MIN_BETS_FOR_VOID_SHARE = 3;
const DAY_MS = 86_400_000;

const NUMBER = String.raw`-?\d+(?:[.,]\d+)?`;
const TARGET = new RegExp(String.raw`^(>=|<=|>|<|=)\s*(${NUMBER})`);
const ACTUAL_NUMBER = new RegExp(String.raw`^(${NUMBER})\s*%?$`);
const ACTUAL_VOID = /^void:\s*\S/;
const EVIDENCE_NONE = /^- none:\s*\S/;
const EVIDENCE_QUOTE = /^- (?:"(.+)"|“(.+)”|«\s*(.+?)\s*»)\s*\|\s*(\S.*)$/;

const isUrl = (value) => /^[a-z][a-z0-9+.-]*:\/\//i.test(value);
const toNumber = (text) => Number(text.replace(',', '.'));

// Word processors and agents swap quote marks and rewrap lines; neither is a changed quote.
const normalize = (text) =>
  text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

function parseArgs(argv) {
  const options = { dir: 'docs/bets', today: new Date().toLocaleDateString('sv'), root: process.cwd() };
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === '--today') options.today = argv[++index];
    else if (argv[index] === '--root') options.root = argv[++index];
    else options.dir = argv[index];
  }
  return options;
}

function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

function parseBet(text) {
  const lines = text.split(/\r?\n/);
  const firstSection = lines.findIndex((line) => line.startsWith('## '));
  const header = firstSection === -1 ? lines : lines.slice(0, firstSection);
  const fields = {};
  for (const line of header) {
    const match = line.match(/^([A-Z][A-Za-z ]*):[ \t]*(.*)$/);
    if (match) fields[match[1]] = match[2].trim();
  }
  const heading = lines.findIndex((line) => line.trim() === '## Evidence');
  const evidence = [];
  if (heading !== -1) {
    for (const line of lines.slice(heading + 1)) {
      if (line.startsWith('## ')) break;
      if (line.trim()) evidence.push(line.trim());
    }
  }
  return { fields, evidence };
}

// Returns null when the file is not text the gate can search.
function readText(path) {
  const buffer = readFileSync(path);
  if (buffer.includes(0) || buffer.subarray(0, 4).toString() === '%PDF') return null;
  return buffer.toString('utf8');
}

const isFile = (path) => existsSync(path) && statSync(path).isFile();

function checkEvidence(evidence, root, report) {
  if (evidence.length === 0) report.fail('no evidence: quote a source, or write "- none: hunch"');
  for (const line of evidence) {
    if (EVIDENCE_NONE.test(line)) {
      report.warn('evidence is a hunch');
      continue;
    }
    const match = line.match(EVIDENCE_QUOTE);
    if (!match) {
      report.fail(`malformed evidence line: ${line}`);
      continue;
    }
    const quote = match[1] ?? match[2] ?? match[3];
    const source = match[4].trim();
    if (isUrl(source)) {
      report.notVerified(`quote not checked, source is a URL: ${source}`);
      continue;
    }
    const path = resolve(root, source);
    if (!isFile(path)) {
      report.fail(`evidence source not found: ${source}`);
      continue;
    }
    const text = readText(path);
    if (text === null) report.notVerified(`quote not checked, source is not text: ${source}`);
    else if (!normalize(text).includes(normalize(quote))) {
      report.fail(`quote not found in ${source}: "${quote}"`);
    }
  }
}

function checkFields(fields, report) {
  for (const name of REQUIRED) if (!fields[name]) report.fail(`missing ${name}`);
  if (fields.Status && !STATUSES.includes(fields.Status)) report.fail(`invalid Status: ${fields.Status}`);
  if (fields.Reversible && !['yes', 'no'].includes(fields.Reversible)) {
    report.fail(`invalid Reversible: ${fields.Reversible}`);
  }
  if (fields.Target && !TARGET.test(fields.Target)) {
    report.fail(`invalid Target, expected a comparator and a number: ${fields.Target}`);
  }
  if (fields['Check on'] && !isDate(fields['Check on'])) report.fail(`invalid Check on: ${fields['Check on']}`);
  if (!fields.Baseline) report.warn('empty Baseline');
}

function checkApproval(fields, report) {
  if (fields.Status !== 'approved' || fields.Reversible !== 'no') return;
  const approver = (fields['Approved by'] ?? '').toLowerCase();
  if (!approver) report.fail('Approved by is empty on an irreversible bet');
  else if (approver === (fields.Owner ?? '').toLowerCase()) {
    report.fail('Approved by must be someone other than the Owner on an irreversible bet');
  }
}

function checkActualAgainstSource(raw, source, root, report) {
  if (isUrl(source)) {
    report.notVerified(`Actual ${raw} not checked, Source is a URL: ${source}`);
    return;
  }
  const path = resolve(root, source);
  const text = isFile(path) ? readText(path) : null;
  const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (text === null || !new RegExp(String.raw`(?<![\d.])${escaped}(?!\d|\.\d)`).test(text)) {
    report.notVerified(`Actual ${raw} not found in Source: ${source}`);
  }
}

function grade(fields, today, root, report) {
  const actual = fields.Actual ?? '';
  const open = fields.Status === 'approved';
  if (!actual) {
    if (!open) return 'draft';
    const checkOn = fields['Check on'] ?? '';
    if (isDate(checkOn)) {
      const days = (Date.parse(checkOn) - Date.parse(today)) / DAY_MS;
      if (days < 0) report.fail(`overdue since ${checkOn}: fill Actual, or write "Actual: void: reason"`);
      if (days > MAX_HORIZON_DAYS) report.warn(`Check on is more than ${MAX_HORIZON_DAYS} days away`);
    }
    return 'open';
  }
  if (ACTUAL_VOID.test(actual)) return 'void';
  const number = actual.match(ACTUAL_NUMBER);
  if (!number) {
    report.fail(`invalid Actual, expected a number or "void: reason": ${actual}`);
    return 'open';
  }
  if (fields.Source) checkActualAgainstSource(number[1], fields.Source, root, report);
  const target = (fields.Target ?? '').match(TARGET);
  if (!target) return 'open';
  const [value, goal] = [toNumber(number[1]), toNumber(target[2])];
  const met = { '>=': value >= goal, '<=': value <= goal, '>': value > goal, '<': value < goal, '=': value === goal };
  return met[target[1]] ? 'hit' : 'missed';
}

function main() {
  const { dir, today, root } = parseArgs(process.argv.slice(2));
  const folder = resolve(root, dir);
  const names = existsSync(folder)
    ? readdirSync(folder).filter((name) => name.endsWith('.md') && name !== 'README.md').sort()
    : [];
  if (names.length === 0) {
    console.log(`NOT VERIFIED ${dir}: no bets found`);
    return 2;
  }

  const counts = { hit: 0, missed: 0, void: 0, open: 0, draft: 0 };
  let failed = false;
  let unverified = false;
  for (const name of names) {
    const report = {
      fail: (message) => {
        failed = true;
        console.log(`FAIL ${name}: ${message}`);
      },
      notVerified: (message) => {
        unverified = true;
        console.log(`NOT VERIFIED ${name}: ${message}`);
      },
      warn: (message) => console.log(`WARN ${name}: ${message}`),
    };
    const { fields, evidence } = parseBet(readFileSync(join(folder, name), 'utf8'));
    checkFields(fields, report);
    checkEvidence(evidence, root, report);
    checkApproval(fields, report);
    counts[grade(fields, today, root, report)] += 1;
  }

  if (names.length >= MIN_BETS_FOR_VOID_SHARE && counts.void / names.length > MAX_VOID_SHARE) {
    console.log(`WARN ${dir}: more than a third of the bets are void`);
  }
  const drafts = counts.draft ? `, ${counts.draft} draft` : '';
  console.log(`${counts.hit} hit, ${counts.missed} missed, ${counts.void} void, ${counts.open} open${drafts}`);
  if (failed) return 1;
  return unverified ? 2 : 0;
}

try {
  process.exitCode = main();
} catch (error) {
  console.log(`NOT VERIFIED check crashed: ${error.message}`);
  process.exitCode = 2;
}
