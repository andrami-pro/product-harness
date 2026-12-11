#!/usr/bin/env node
// check-quotes.mjs — every quoted span in interview notes must be in the transcript, word for word.
// Zero dependencies, so it travels with the skill folder.
// Run from the repo root: node <skill-folder>/check-quotes.mjs [notes-dir] [--root dir]
// Exit 0 pass, 1 fail, 2 not verified. The worst state wins; warnings never change the exit code.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const QUOTE = /"([^"\n]+)"|“([^”\n]+)”|«\s*([^»\n]+?)\s*»/g;

const isUrl = (value) => /^[a-z][a-z0-9+.-]*:\/\//i.test(value);
const isFile = (path) => existsSync(path) && statSync(path).isFile();

// Word processors and agents swap quote marks and rewrap lines; neither is a changed quote.
const normalize = (text) =>
  text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

// Returns null when the file is not text the check can search.
function readText(path) {
  const buffer = readFileSync(path);
  if (buffer.includes(0) || buffer.subarray(0, 4).toString() === '%PDF') return null;
  return buffer.toString('utf8');
}

function parseArgs(argv) {
  const options = { dir: 'docs/interviews/notes', root: process.cwd() };
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === '--root') options.root = argv[++index];
    else options.dir = argv[index];
  }
  return options;
}

// Returns how many quotes were compared with the transcript.
function checkNotes(text, root, report) {
  const source = (text.match(/^Source:[ \t]*(.*)$/m)?.[1] ?? '').trim();
  const quotes = [...text.matchAll(QUOTE)].map((match) => match[1] ?? match[2] ?? match[3]);
  if (!source) {
    report.fail('missing Source');
    return 0;
  }
  if (isUrl(source)) {
    report.notVerified(`quotes not checked, Source is a URL: ${source}`);
    return 0;
  }
  const path = resolve(root, source);
  if (!isFile(path)) {
    report.fail(`Source not found: ${source}`);
    return 0;
  }
  const transcript = readText(path);
  if (transcript === null) {
    report.notVerified(`quotes not checked, Source is not text: ${source}`);
    return 0;
  }
  if (quotes.length === 0) report.warn('no quotes: nothing here is in the customer\'s words');
  const haystack = normalize(transcript);
  for (const quote of quotes) {
    if (!haystack.includes(normalize(quote))) report.fail(`quote not found in ${source}: "${quote}"`);
  }
  return quotes.length;
}

function main() {
  const { dir, root } = parseArgs(process.argv.slice(2));
  const folder = resolve(root, dir);
  const names = existsSync(folder)
    ? readdirSync(folder).filter((name) => name.endsWith('.md') && name !== 'README.md').sort()
    : [];
  if (names.length === 0) {
    console.log(`NOT VERIFIED ${dir}: no notes found`);
    return 2;
  }
  let failed = false;
  let unverified = false;
  let checked = 0;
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
    checked += checkNotes(readFileSync(join(folder, name), 'utf8'), root, report);
  }
  const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
  console.log(`${plural(checked, 'quote')} checked in ${plural(names.length, 'note')}`);
  if (failed) return 1;
  return unverified ? 2 : 0;
}

try {
  process.exitCode = main();
} catch (error) {
  console.log(`NOT VERIFIED check crashed: ${error.message}`);
  process.exitCode = 2;
}
