#!/usr/bin/env node
// validate.mjs — the repo's own gate. Run from anywhere: node scripts/validate.mjs
// Exit 0 pass, 1 fail, 2 not verified, the same three states as the bet gate.

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS_DIR = 'plugins/product-harness/skills';
const SKILLS = ['ab-readout', 'demand-test', 'grill', 'hand-off', 'interview-notes', 'product-bet', 'prototype-question'];
const SCRIPTS = [
  'ab-readout/abtest.mjs',
  'hand-off/check-tickets.mjs',
  'interview-notes/check-quotes.mjs',
  'product-bet/check.mjs',
].map((path) => `${SKILLS_DIR}/${path}`);
const REQUIRED_FILES = [
  'README.md',
  'AGENTS.md',
  'CLAUDE.md',
  'GLOSSARY.md',
  'LICENSE',
  'private-terms.example.json',
  'docs/constitution.md',
  'docs/prds/PRD-000-foundations.md',
  'docs/bet-file.md',
  'CREDITS.md',
  '.claude-plugin/marketplace.json',
  'plugins/product-harness/.claude-plugin/plugin.json',
  ...SKILLS.map((name) => `${SKILLS_DIR}/${name}/SKILL.md`),
  ...SCRIPTS,
  `${SKILLS_DIR}/product-bet/templates/bet.md`,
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
  const offenders = [];
  for (const name of SKILLS) {
    const block = read(`${SKILLS_DIR}/${name}/SKILL.md`).match(/^---\n([\s\S]*?)\n---\n/);
    if (!block) {
      offenders.push(`${name}: no frontmatter`);
      continue;
    }
    if (!new RegExp(`^name: ${name}$`, 'm').test(block[1])) offenders.push(`${name}: name does not match its folder`);
    const line = block[1]
      .split('\n')
      .find((entry) => /^ *[a-z-]+: /.test(entry) && !/^ *[a-z-]+: "/.test(entry) && entry.indexOf(': ') !== entry.lastIndexOf(': '));
    if (line) offenders.push(`${name}: unquoted value contains a colon: ${line.trim()}`);
  }
  if (offenders.length) fail('frontmatter', offenders.join('; '));
  else pass(`frontmatter (${SKILLS.length} skills)`);
}

// The constitution's fourth principle: a skill that does not say what it misses does not ship.
function checkBlindSpots() {
  const silent = SKILLS.filter((name) => !/^## Blind spots$/m.test(read(`${SKILLS_DIR}/${name}/SKILL.md`)));
  const listed = readdirSync(join(ROOT, SKILLS_DIR)).filter((name) => !SKILLS.includes(name));
  if (silent.length) fail('blind spots', `no "## Blind spots" section: ${silent.join(', ')}`);
  else if (listed.length) fail('blind spots', `skill folder not listed in validate.mjs: ${listed.join(', ')}`);
  else pass('blind spots');
}

function checkLineBudgets() {
  const over = Object.entries(LINE_BUDGETS).filter(([path, limit]) => read(path).split('\n').length > limit);
  if (over.length) fail('line budgets', over.map(([path, limit]) => `${path} over ${limit}`).join(', '));
  else pass('line budgets');
}

// The gate has to stay copyable with cp -R: standard library only, and no network.
function checkGatesAreSelfContained() {
  const offenders = [];
  for (const path of SCRIPTS) {
    const source = read(path);
    const foreign = [...source.matchAll(/from '([^']+)'/g)].map((match) => match[1]).filter((name) => !name.startsWith('node:'));
    if (foreign.length) offenders.push(`${path}: non-standard import ${foreign.join(', ')}`);
    else if (/\bfetch\(|node:https?|node:net/.test(source)) offenders.push(`${path}: network access`);
  }
  if (offenders.length) fail('self-contained gates', offenders.join('; '));
  else pass(`self-contained gates (${SCRIPTS.length})`);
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
  const files = readdirSync(join(ROOT, 'tests')).filter((name) => name.endsWith('.test.mjs')).map((name) => `tests/${name}`);
  const result = spawnSync(process.execPath, ['--test', ...files], { cwd: ROOT, encoding: 'utf8' });
  const count = (result.stdout.match(/^(?:#|ℹ) pass (\d+)/m) ?? [])[1];
  if (result.status === 0) pass(`tests (${count})`);
  else fail('tests', (result.stdout.match(/^# fail \d+/m) ?? ['did not run'])[0]);
}

for (const step of [
  checkRequiredFiles,
  checkManifests,
  checkFrontmatter,
  checkBlindSpots,
  checkLineBudgets,
  checkGatesAreSelfContained,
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
