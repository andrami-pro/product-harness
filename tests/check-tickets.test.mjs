import assert from 'node:assert/strict';
import { test } from 'node:test';
import { join } from 'node:path';
import { project, run, skill, ROOT } from './helpers.mjs';

const CHECK = skill('hand-off', 'check-tickets.mjs');
const BET = ['# 04 — Usage-based pricing', '', 'Status: approved', 'Owner: ana', ''].join('\n');
const TICKET = {
  Status: 'ready-for-agent',
  'Blocked by': 'None',
  Bet: 'docs/bets/04-usage-based-pricing.md',
  Door: 'two-way',
  'Signed by': '',
  Review: 'known',
};
const ticket = (overrides = {}) => {
  const fields = { ...TICKET, ...overrides };
  for (const key of Object.keys(fields)) if (fields[key] === null) delete fields[key];
  return ['# 01 — Meter usage', '', ...Object.entries(fields).map(([k, v]) => `${k}: ${v}`), '', '## What to build', '', 'Usage is counted per workspace.', ''].join('\n');
};
const check = (tickets, bet = BET) =>
  run(
    CHECK,
    ['docs/tickets/04-usage-based-pricing'],
    project({
      'docs/bets/04-usage-based-pricing.md': bet,
      ...Object.fromEntries(Object.entries(tickets).map(([name, text]) => [`docs/tickets/04-usage-based-pricing/${name}`, text])),
    }),
  );

test('a complete ticket passes', () => {
  const { code, out } = check({ '01-meter-usage.md': ticket() });
  assert.equal(code, 0, out);
  assert.match(out, /1 ticket, 0 one-way doors, 0 to read in full/);
});

for (const field of ['Status', 'Blocked by', 'Bet', 'Door', 'Review']) {
  test(`a ticket without ${field} fails`, () => {
    const { code, out } = check({ '01-meter-usage.md': ticket({ [field]: null }) });
    assert.equal(code, 1, out);
    assert.match(out, new RegExp(`FAIL 01-meter-usage\\.md: missing ${field}`));
  });
}

test('a Door outside one-way or two-way fails', () => {
  assert.equal(check({ '01-a.md': ticket({ Door: 'revolving' }) }).code, 1);
});

test('a Review outside core, known or periphery fails', () => {
  assert.equal(check({ '01-a.md': ticket({ Review: 'later' }) }).code, 1);
});

test('a one-way door nobody signed fails', () => {
  const { code, out } = check({ '01-a.md': ticket({ Door: 'one-way' }) });
  assert.equal(code, 1, out);
  assert.match(out, /FAIL 01-a\.md: Signed by is empty on a one-way door/);
});

test('a signed one-way door passes and is counted', () => {
  const { code, out } = check({ '01-a.md': ticket({ Door: 'one-way', 'Signed by': 'ben', Review: 'core' }) });
  assert.equal(code, 0, out);
  assert.match(out, /1 ticket, 1 one-way door, 1 to read in full/);
});

test('a ticket pointing at a missing bet fails', () => {
  const { code, out } = check({ '01-a.md': ticket({ Bet: 'docs/bets/99-ghost.md' }) });
  assert.equal(code, 1, out);
  assert.match(out, /FAIL.*99-ghost\.md/);
});

test('a ticket for a bet nobody approved fails', () => {
  const { code, out } = check({ '01-a.md': ticket() }, BET.replace('approved', 'draft'));
  assert.equal(code, 1, out);
  assert.match(out, /FAIL 01-a\.md: bet is not approved/);
});

test('a blocker that is not a ticket in the folder fails', () => {
  const { code, out } = check({ '01-a.md': ticket(), '02-b.md': ticket({ 'Blocked by': '01, 07' }) });
  assert.equal(code, 1, out);
  assert.match(out, /FAIL 02-b\.md: blocked by 07, which is not a ticket here/);
});

test('blockers that exist pass', () => {
  const { code, out } = check({ '01-a.md': ticket(), '02-b.md': ticket({ 'Blocked by': '01' }) });
  assert.equal(code, 0, out);
});

test('a folder with no tickets is not verified', () => {
  const { code, out } = check({});
  assert.equal(code, 2, out);
  assert.match(out, /NOT VERIFIED.*no tickets found/);
});

test('the acme example passes and the broken example fails', () => {
  const dir = 'docs/tickets/04-usage-based-pricing';
  assert.equal(run(CHECK, [dir], join(ROOT, 'examples/acme')).code, 0);
  const broken = run(CHECK, ['docs/tickets/02-no-approver'], join(ROOT, 'examples/broken'));
  assert.equal(broken.code, 1, broken.out);
});
