#!/usr/bin/env node
// validate.mjs — the repo's own gate. Run from anywhere: node scripts/validate.mjs
// Exit 0 pass, 1 fail, 2 not verified, the same three states as the bet gate.

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = 'plugins/product-harness/skills/product-bet';
const REQUIRED_FILES = [
  'README.md',
  'AGENTS.md',
  'CLAUDE.md',
  'GLOSSARY.md',
  'LICENSE',
  'private-terms.example.json',
  'docs/constitution.md',
  'docs/prds/PRD-000-foundations.md',
  '.claude-plugin/marketplace.json',
  'plugins/product-harness/.claude-plugin/plugin.json',
  `${SKILL}/SKILL.md`,
  `${SKILL}/check.mjs`,
  `${SKILL}/templates/bet.md`,
];
const LINE_BUDGETS = { 'README.md': 150, 'AGENTS.md': 200 };

let failed = false;
let unverified = false;
const pass = (name) => console.log(`pass ${name}`);
const fail = (name, detail) => {
  failed = true;
  console.log(`FAIL ${name}: ${detail}`);
};
const notVerified = (name, detail) => {
  unverified = true;
  console.log(`NOT VERIFIED ${name}: ${detail}`);
};
const read = (path) => readFileSync(join(ROOT, path), 'utf8');

function checkRequiredFiles() {
  const missing = REQUIRED_FILES.filter((path) => !existsSync(join(ROOT, path)));
  if (missing.length) fail('required files', missing.join(', '));
  else pass('required files');
}

function checkManifests() {
  const marketplace = JSON.parse(read('.claude-plugin/marketplace.json'));
  const plugin = JSON.parse(read('plugins/product-harness/.claude-plugin/plugin.json'));
  const entry = marketplace.plugins.find((candidate) => candidate.name === plugin.name);
  if (!entry) fail('manifests', `marketplace does not list ${plugin.name}`);
  else if (entry.description !== plugin.description) fail('manifests', 'descriptions differ');
  else pass('manifests');
}

// Hosts parse frontmatter leniently and GitHub does not, so an unquoted ": " must fail here first.
function checkFrontmatter() {
  const text = read(`${SKILL}/SKILL.md`);
  const block = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!block) {
    fail('frontmatter', 'SKILL.md has no frontmatter');
    return;
  }
  const offender = block[1]
    .split('\n')
    .find((line) => /^[a-z-]+: /.test(line) && !/^[a-z-]+: "/.test(line) && line.indexOf(': ') !== line.lastIndexOf(': '));
  if (offender) fail('frontmatter', `unquoted value contains a colon: ${offender}`);
  else pass('frontmatter');
}

function checkLineBudgets() {
  const over = Object.entries(LINE_BUDGETS).filter(([path, limit]) => read(path).split('\n').length > limit);
  if (over.length) fail('line budgets', over.map(([path, limit]) => `${path} over ${limit}`).join(', '));
  else pass('line budgets');
}

// The gate has to stay copyable with cp -R: standard library only, and no network.
function checkGateIsSelfContained() {
  const source = read(`${SKILL}/check.mjs`);
  const imports = [...source.matchAll(/from '([^']+)'/g)].map((match) => match[1]);
  const foreign = imports.filter((name) => !name.startsWith('node:'));
  if (foreign.length) fail('self-contained gate', `non-standard import: ${foreign.join(', ')}`);
  else if (/\bfetch\(|node:https?|node:net/.test(source)) fail('self-contained gate', 'network access');
  else pass('self-contained gate');
}

// Findings withhold the matched term: a public log must not repeat what the gate protects.
function checkPrivateTerms() {
  const termsPath = join(ROOT, 'private-terms.json');
  if (!existsSync(termsPath)) {
    notVerified('private terms', 'private-terms.json is missing, nothing was scanned');
    return;
  }
  const { substring = [], fenced = [] } = JSON.parse(readFileSync(termsPath, 'utf8'));
  if (substring.length + fenced.length === 0) {
    fail('private terms', 'private-terms.json is empty');
    return;
  }
  const escape = (term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = [
    ...substring.map((term) => new RegExp(escape(term), 'i')),
    ...fenced.map((term) => new RegExp(`(?<![a-z])${escape(term)}(?![a-z])`, 'i')),
  ];
  const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);
  const hits = files.filter((file) => {
    if (!existsSync(join(ROOT, file))) return false;
    const text = read(file);
    return patterns.some((pattern) => pattern.test(text));
  });
  if (hits.length) fail('private terms', `pattern withheld, found in ${hits.join(', ')}`);
  else pass(`private terms (${files.length} files)`);
}

function checkTests() {
  const result = spawnSync(process.execPath, ['--test', 'tests/check.test.mjs'], { cwd: ROOT, encoding: 'utf8' });
  if (result.status === 0) pass('tests');
  else fail('tests', (result.stdout.match(/^# fail \d+/m) ?? ['did not run'])[0]);
}

for (const step of [
  checkRequiredFiles,
  checkManifests,
  checkFrontmatter,
  checkLineBudgets,
  checkGateIsSelfContained,
  checkPrivateTerms,
  checkTests,
]) {
  try {
    step();
  } catch (error) {
    notVerified(step.name, error.message);
  }
}

process.exitCode = failed ? 1 : unverified ? 2 : 0;
