import assert from 'node:assert/strict';
import { test } from 'node:test';
import { project, run, skill, ROOT } from './helpers.mjs';
import { join } from 'node:path';

const CHECK = skill('interview-notes', 'check-quotes.mjs');
const TRANSCRIPT = 'I export it to a spreadsheet every Friday.\nNobody reads the weekly report.\n';
const notes = ({ source = 'docs/interviews/p4.md', body = '- "Nobody reads the weekly report."' } = {}) =>
  ['# Notes: p4', '', ...(source === null ? [] : [`Source: ${source}`]), '', '## Quotes', '', body, ''].join('\n');
const check = (files) => run(CHECK, ['docs/interviews/notes'], project(files));
const withNotes = (text, extra = {}) =>
  check({ 'docs/interviews/p4.md': TRANSCRIPT, 'docs/interviews/notes/p4.md': text, ...extra });

test('notes whose quotes are all in the transcript pass', () => {
  const { code, out } = withNotes(notes());
  assert.equal(code, 0, out);
  assert.match(out, /1 quote checked in 1 note/);
});

test('an invented quote fails', () => {
  const { code, out } = withNotes(notes({ body: '- "We would pay double for this."' }));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL p4\.md: quote not found in docs\/interviews\/p4\.md: "We would pay double for this\."/);
});

test('a quote outside the Quotes section is checked too', () => {
  const text = `${notes()}\n## What we heard\n\n- She said "reports are the best part".\n`;
  const { code, out } = withNotes(text);
  assert.equal(code, 1, out);
  assert.match(out, /reports are the best part/);
});

test('a quote matches across line breaks and typographic marks', () => {
  const { code, out } = withNotes(notes({ body: '- “every Friday. Nobody reads”\n- « Nobody reads the weekly report. »' }));
  assert.equal(code, 0, out);
  assert.match(out, /2 quotes checked/);
});

test('notes without a Source line fail', () => {
  const { code, out } = withNotes(notes({ source: null }));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL p4\.md: missing Source/);
});

test('a Source that does not exist fails', () => {
  const { code, out } = withNotes(notes({ source: 'docs/interviews/ghost.md' }));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL.*ghost\.md/);
});

test('a Source behind a URL is not verified', () => {
  const { code, out } = withNotes(notes({ source: 'https://example.com/recording/91' }));
  assert.equal(code, 2, out);
  assert.match(out, /NOT VERIFIED p4\.md/);
});

test('a Source that is not text is not verified', () => {
  const { code, out } = withNotes(notes({ source: 'docs/interviews/p4.pdf' }), { 'docs/interviews/p4.pdf': '%PDF-1.7 binary' });
  assert.equal(code, 2, out);
});

test('notes with no quote at all pass with a warning', () => {
  const { code, out } = withNotes(notes({ body: '- She exports data by hand.' }));
  assert.equal(code, 0, out);
  assert.match(out, /WARN p4\.md: no quotes/);
});

test('a folder with no notes is not verified', () => {
  const { code, out } = check({ 'docs/interviews/p4.md': TRANSCRIPT });
  assert.equal(code, 2, out);
  assert.match(out, /NOT VERIFIED.*no notes found/);
});

test('a failure outranks a not verified', () => {
  const { code } = check({
    'docs/interviews/p4.md': TRANSCRIPT,
    'docs/interviews/notes/a.md': notes({ source: 'https://example.com/x' }),
    'docs/interviews/notes/b.md': notes({ body: '- "Invented."' }),
  });
  assert.equal(code, 1);
});

test('the acme example passes and the broken example fails', () => {
  assert.equal(run(CHECK, ['docs/interviews/notes'], join(ROOT, 'examples/acme')).code, 0);
  const broken = run(CHECK, ['docs/interviews/notes'], join(ROOT, 'examples/broken'));
  assert.equal(broken.code, 1, broken.out);
});
