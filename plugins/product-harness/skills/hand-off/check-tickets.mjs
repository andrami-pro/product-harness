#!/usr/bin/env node
// check-tickets.mjs — tickets handed to a build loop: each one names its bet, its door and how closely a person reads it.
// Zero dependencies, so it travels with the skill folder.
// Run from the repo root: node <skill-folder>/check-tickets.mjs <tickets-dir> [--root dir]
// Exit 0 pass, 1 fail, 2 not verified. The worst state wins.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const REQUIRED = ['Status', 'Blocked by', 'Bet', 'Door', 'Review'];
const DOORS = ['one-way', 'two-way'];
const REVIEWS = ['core', 'known', 'periphery'];

const isFile = (path) => existsSync(path) && statSync(path).isFile();
const idOf = (name) => name.match(/^(\d+)/)?.[1];

function parseArgs(argv) {
  const options = { dir: 'docs/tickets', root: process.cwd() };
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === '--root') options.root = argv[++index];
    else options.dir = argv[index];
  }
  return options;
}

// Fields are the "Key: value" lines above the first "## " section.
function parseFields(text) {
  const lines = text.split(/\r?\n/);
  const firstSection = lines.findIndex((line) => line.startsWith('## '));
  const fields = {};
  for (const line of firstSection === -1 ? lines : lines.slice(0, firstSection)) {
    const match = line.match(/^([A-Z][A-Za-z ]*):[ \t]*(.*)$/);
    if (match) fields[match[1]] = match[2].trim();
  }
  return fields;
}

function checkBet(path, root, report) {
  const file = resolve(root, path);
  if (!isFile(file)) report.fail(`Bet not found: ${path}`);
  else if (parseFields(readFileSync(file, 'utf8')).Status !== 'approved') report.fail('bet is not approved');
}

function checkTicket(fields, ids, root, report) {
  for (const name of REQUIRED) if (!fields[name]) report.fail(`missing ${name}`);
  if (fields.Door && !DOORS.includes(fields.Door)) report.fail(`invalid Door: ${fields.Door}`);
  if (fields.Review && !REVIEWS.includes(fields.Review)) report.fail(`invalid Review: ${fields.Review}`);
  if (fields.Door === 'one-way' && !fields['Signed by']) report.fail('Signed by is empty on a one-way door');
  if (fields.Bet) checkBet(fields.Bet, root, report);
  const blockers = fields['Blocked by'] ?? '';
  if (blockers && !/^none\b/i.test(blockers)) {
    for (const blocker of blockers.match(/\d+/g) ?? []) {
      if (!ids.has(blocker)) report.fail(`blocked by ${blocker}, which is not a ticket here`);
    }
  }
}

function main() {
  const { dir, root } = parseArgs(process.argv.slice(2));
  const folder = resolve(root, dir);
  const names = existsSync(folder)
    ? readdirSync(folder).filter((name) => name.endsWith('.md') && idOf(name)).sort()
    : [];
  if (names.length === 0) {
    console.log(`NOT VERIFIED ${dir}: no tickets found`);
    return 2;
  }
  const ids = new Set(names.map(idOf));
  let failed = false;
  let oneWay = 0;
  let core = 0;
  for (const name of names) {
    const report = {
      fail: (message) => {
        failed = true;
        console.log(`FAIL ${name}: ${message}`);
      },
    };
    const fields = parseFields(readFileSync(join(folder, name), 'utf8'));
    checkTicket(fields, ids, root, report);
    if (fields.Door === 'one-way') oneWay += 1;
    if (fields.Review === 'core') core += 1;
  }
  const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
  console.log(`${plural(names.length, 'ticket')}, ${plural(oneWay, 'one-way door')}, ${core} to read in full`);
  return failed ? 1 : 0;
}

try {
  process.exitCode = main();
} catch (error) {
  console.log(`NOT VERIFIED check crashed: ${error.message}`);
  process.exitCode = 2;
}
