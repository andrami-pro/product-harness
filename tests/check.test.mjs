import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = join(ROOT, 'plugins/product-harness/skills/product-bet/check.mjs');
const TODAY = '2026-11-02';

const BET = {
  Status: 'approved',
  Owner: 'ana',
  'Approved by': 'ben',
  Reversible: 'yes',
  Metric: 'annual share of signups',
  Source: 'docs/evidence/plan-mix.csv',
  Baseline: '18%',
  Target: '>= 24%',
  'Check on': '2026-12-15',
  'If missed': 'remove the nudge',
  Actual: '',
};
const EVIDENCE = ['- "Yearly if savings show." | docs/interviews/p4.md'];

const renderBet = (fields, evidence) =>
  [
    '# 01 — Annual plan nudge',
    '',
    ...Object.entries(fields).map(([key, value]) => `${key}: ${value}`),
    '',
    '## Evidence',
    '',
    ...evidence,
    '',
  ].join('\n');

function project({ bets = [{}], evidence = EVIDENCE, files = {} } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'product-bet-'));
  const sources = {
    'docs/interviews/p4.md': 'I would pay yearly.\nYearly if savings show.\n',
    'docs/evidence/plan-mix.csv': 'week,annual_share\n2026-11-30,26\n',
    ...files,
  };
  for (const [path, content] of Object.entries(sources)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  }
  mkdirSync(join(dir, 'docs/bets'), { recursive: true });
  bets.forEach((overrides, index) => {
    const number = String(index + 1).padStart(2, '0');
    const fields = { ...BET, ...overrides };
    for (const key of Object.keys(fields)) if (fields[key] === null) delete fields[key];
    writeFileSync(join(dir, `docs/bets/${number}-bet.md`), renderBet(fields, evidence));
  });
  return dir;
}

function run(dir, args = ['docs/bets']) {
  const result = spawnSync(process.execPath, [CHECK, ...args, '--today', TODAY], {
    cwd: dir,
    encoding: 'utf8',
  });
  rmSync(dir, { recursive: true, force: true });
  return { code: result.status, out: result.stdout + result.stderr };
}

test('a complete open bet passes and is counted as open', () => {
  const { code, out } = run(project());
  assert.equal(code, 0, out);
  assert.match(out, /0 hit, 0 missed, 0 void, 1 open/);
});

for (const field of ['Status', 'Owner', 'Reversible', 'Metric', 'Source', 'If missed', 'Target', 'Check on']) {
  test(`a bet without ${field} fails`, () => {
    const { code, out } = run(project({ bets: [{ [field]: null }] }));
    assert.equal(code, 1, out);
    assert.match(out, new RegExp(`FAIL.*${field}`));
  });
}

test('a Status outside the vocabulary fails', () => {
  assert.equal(run(project({ bets: [{ Status: 'maybe' }] })).code, 1);
});

test('a Reversible value outside yes or no fails', () => {
  assert.equal(run(project({ bets: [{ Reversible: 'probably' }] })).code, 1);
});

test('a Target without comparator and number fails', () => {
  const { code, out } = run(project({ bets: [{ Target: 'more annual plans' }] }));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL.*Target/);
});

test('a Check on that is not a real date fails', () => {
  const { code, out } = run(project({ bets: [{ 'Check on': '2026-13-40' }] }));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL.*Check on/);
});

test('a bet with no evidence fails', () => {
  const { code, out } = run(project({ evidence: [] }));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL.*evidence/i);
});

test('a malformed evidence line fails', () => {
  assert.equal(run(project({ evidence: ['- users seem to like it'] })).code, 1);
});

test('evidence pointing at a missing local file fails', () => {
  const { code, out } = run(project({ evidence: ['- "Yearly if savings show." | docs/interviews/ghost.md'] }));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL.*ghost\.md/);
});

test('an invented quote fails', () => {
  const { code, out } = run(project({ evidence: ['- "I would switch tomorrow." | docs/interviews/p4.md'] }));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL.*quote not found/);
});

test('a quote matches across line breaks and repeated spaces', () => {
  const { code, out } = run(
    project({
      evidence: ['- "pay yearly. Yearly if" | docs/interviews/p4.md'],
    }),
  );
  assert.equal(code, 0, out);
});

test('typographic quotes and apostrophes match their plain forms', () => {
  const { code, out } = run(
    project({
      evidence: ['- «I don’t need it» | docs/interviews/q.md'],
      files: { 'docs/interviews/q.md': "I don't need it\n" },
    }),
  );
  assert.equal(code, 0, out);
});

test('an approved irreversible bet needs an approver', () => {
  const { code, out } = run(project({ bets: [{ Reversible: 'no', 'Approved by': null }] }));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL.*Approved by/);
});

test('the owner cannot approve their own irreversible bet', () => {
  const { code, out } = run(project({ bets: [{ Reversible: 'no', 'Approved by': 'Ana' }] }));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL.*Approved by/);
});

test('a draft irreversible bet does not need an approver yet', () => {
  const { code, out } = run(project({ bets: [{ Status: 'draft', Reversible: 'no', 'Approved by': null }] }));
  assert.equal(code, 0, out);
});

test('an overdue bet with no Actual fails: silence is the only failure', () => {
  const { code, out } = run(project({ bets: [{ 'Check on': '2026-10-01' }] }));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL.*overdue/);
});

test('a missed bet passes: being wrong is not a failure', () => {
  const { code, out } = run(
    project({
      bets: [{ 'Check on': '2026-10-01', Actual: '19%' }],
      files: { 'docs/evidence/plan-mix.csv': 'week,annual_share\n2026-09-30,19\n' },
    }),
  );
  assert.equal(code, 0, out);
  assert.match(out, /0 hit, 1 missed, 0 void, 0 open/);
});

test('void clears an overdue bet in one line', () => {
  const { code, out } = run(project({ bets: [{ 'Check on': '2026-10-01', Actual: 'void: never shipped' }] }));
  assert.equal(code, 0, out);
  assert.match(out, /0 hit, 0 missed, 1 void, 0 open/);
});

test('an Actual that is neither a number nor void fails', () => {
  const { code, out } = run(project({ bets: [{ Actual: 'pretty good' }] }));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL.*Actual/);
});

test('void without a reason fails', () => {
  assert.equal(run(project({ bets: [{ Actual: 'void:' }] })).code, 1);
});

for (const [target, actual, expected] of [
  ['>= 24%', '24%', 'hit'],
  ['>= 24%', '23.9%', 'missed'],
  ['> 24', '24', 'missed'],
  ['<= 3', '3', 'hit'],
  ['< 3', '3', 'missed'],
  ['= 1', '1', 'hit'],
]) {
  test(`code computes ${expected} for ${actual} against ${target}`, () => {
    const { code, out } = run(
      project({
        bets: [{ Target: target, Actual: actual }],
        files: { 'docs/evidence/plan-mix.csv': `value\n${actual.replace('%', '')}\n` },
      }),
    );
    assert.equal(code, 0, out);
    assert.match(out, new RegExp(expected === 'hit' ? '1 hit, 0 missed' : '0 hit, 1 missed'));
  });
}

test('evidence behind a URL is not verified, never green', () => {
  const { code, out } = run(project({ evidence: ['- "Monthly feels safer." | https://notes.example/n/91'] }));
  assert.equal(code, 2, out);
  assert.match(out, /NOT VERIFIED.*notes\.example/);
});

test('evidence in a binary file is not verified', () => {
  const { code, out } = run(
    project({
      evidence: ['- "Yearly if savings show." | docs/interviews/call.bin'],
      files: { 'docs/interviews/call.bin': Buffer.from([0, 1, 2, 3]) },
    }),
  );
  assert.equal(code, 2, out);
});

test('an Actual missing from its local Source is not verified', () => {
  const { code, out } = run(project({ bets: [{ Actual: '31%' }] }));
  assert.equal(code, 2, out);
  assert.match(out, /NOT VERIFIED.*31/);
});

test('an Actual whose Source is a URL is not verified', () => {
  const { code } = run(project({ bets: [{ Actual: '26%', Source: 'https://stats.example/plan-mix' }] }));
  assert.equal(code, 2);
});

test('zero bets is not verified: a gate that read nothing is not green', () => {
  const { code, out } = run(project({ bets: [] }));
  assert.equal(code, 2, out);
  assert.match(out, /NOT VERIFIED/);
});

test('a missing bets folder is not verified', () => {
  const { code } = run(project(), ['docs/nothing-here']);
  assert.equal(code, 2);
});

test('the worst state wins: a failure beats not verified', () => {
  const { code } = run(
    project({
      bets: [{ Owner: null }],
      evidence: ['- "Monthly feels safer." | https://notes.example/n/91'],
    }),
  );
  assert.equal(code, 1);
});

test('a hunch is allowed and only warns', () => {
  const { code, out } = run(project({ evidence: ['- none: founder intuition'] }));
  assert.equal(code, 0, out);
  assert.match(out, /WARN.*hunch/);
});

test('an empty Baseline only warns', () => {
  const { code, out } = run(project({ bets: [{ Baseline: '' }] }));
  assert.equal(code, 0, out);
  assert.match(out, /WARN.*Baseline/);
});

test('a Check on beyond 180 days only warns', () => {
  const { code, out } = run(project({ bets: [{ 'Check on': '2028-01-01' }] }));
  assert.equal(code, 0, out);
  assert.match(out, /WARN.*180/);
});

test('more than a third of voids only warns', () => {
  const voided = { 'Check on': '2026-10-01', Actual: 'void: pivoted' };
  const { code, out } = run(project({ bets: [voided, voided, {}] }));
  assert.equal(code, 0, out);
  assert.match(out, /WARN.*void/);
});

test('README.md inside the bets folder is ignored', () => {
  const dir = project();
  writeFileSync(join(dir, 'docs/bets/README.md'), '# Bets\n');
  const { code, out } = run(dir);
  assert.equal(code, 0, out);
  assert.match(out, /1 open/);
});

test('the public example passes and prints its scoreboard', () => {
  const result = spawnSync(process.execPath, [CHECK, 'docs/bets', '--today', TODAY], {
    cwd: join(ROOT, 'examples/acme'),
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /1 hit, 1 missed, 1 void, 1 open/);
});

test('every bet in the broken example fails on its own rule', () => {
  const result = spawnSync(process.execPath, [CHECK, 'docs/bets', '--today', TODAY], {
    cwd: join(ROOT, 'examples/broken'),
    encoding: 'utf8',
  });
  assert.equal(result.status, 1, result.stdout + result.stderr);
  for (const file of ['01-invented-quote', '02-no-approver', '03-silent-overdue']) {
    assert.match(result.stdout, new RegExp(`FAIL ${file}\\.md`));
  }
});
