import test from 'node:test';
import assert from 'node:assert/strict';
import packet from '../examples/meridian-week-1-input.json' with { type: 'json' };
import { readOutcome } from '../practice/day46/report.mjs';
import { runAgent } from '../lib/runner.mjs';

const criterion = packet.requirements.find(r => r.id === 'AC2');
const message = "Error: expect(locator).toBeDisabled() failed\nLocator:  getByRole('button', { name: 'Continue', exact: true })\nExpected: disabled\nReceived: enabled\n\nCall log:\nprivate fixture data";
function makeReport(error = message) {
  const attempt = { status: 'failed', retry: 0, error: { message: error }, steps: [
    { title: 'Open the Meridian driver form' },
    { title: 'Enter name, email, age and years licensed' },
    { title: 'Check the Continue button', error: { message: error } },
  ] };
  const check = { status: 'unexpected', expectedStatus: 'passed', results: [attempt] };
  return { errors: [], suites: [{ file: 'quote.spec.cjs', specs: [{
    title: 'AC2 — Continue after entering the four driver fields', tests: [check],
  }] }] };
}
async function decide(report) {
  const evidence = readOutcome(report, 1, criterion);
  return runAgent({ agent: 'triage', mode: 'rules', stage: 'tools', packet: evidence },
    { provider: () => { throw new Error('Rule mode must not call a provider.'); } });
}
test('a failed check is diagnosed from the criterion, completed steps and browser outcome', async () => {
  const run = await decide(makeReport());
  assert.equal(run.result.classification, 'test_defect');
  assert.equal(run.budget.calls, 0);
  assert.equal(run.budget.tools, 3);
  assert.doesNotMatch(JSON.stringify(run.packet), /private fixture data/);
});
test('a changed locator or unfinished setup cannot establish this test defect', async () => {
  const changed = makeReport(message.replace("name: 'Continue'", "name: 'Other'"));
  assert.equal((await decide(changed)).result.classification, 'insufficient_evidence');
  const early = makeReport();
  early.suites[0].specs[0].tests[0].results[0].steps[1].error = { message: 'setup failed' };
  assert.equal((await decide(early)).result.classification, 'insufficient_evidence');
});
test('a recognized connection error prompts an environment check', async () => {
  assert.equal((await decide(makeReport('page.goto: net::ERR_NAME_NOT_RESOLVED'))).result.classification, 'environment');
});
test('only a matching single-test pass skips analysis', () => {
  const report = makeReport();
  const check = report.suites[0].specs[0].tests[0];
  check.status = 'expected';
  check.results = [{ status: 'passed', retry: 0 }];
  assert.equal(readOutcome(report, 0, criterion), null);
  assert.throws(() => readOutcome(report, 1, criterion));
  report.errors.push({ message: 'global teardown failed' });
  assert.throws(() => readOutcome(report, 0, criterion));
  assert.throws(() => readOutcome({ suites: [], errors: [] }, 0, criterion));
});
test('DeepSeek can complete one JSON-only formatting turn, with a second invalid answer rejected', async () => {
  const evidence = readOutcome(makeReport(), 1, criterion);
  const reference = (await decide(makeReport())).result;
  for (const valid of [true, false]) {
    const provider = async ({ requireTool, finalOnly }) => {
      if (requireTool) return { stop_reason: 'tool_use', content: [
        { type: 'tool_use', id: 't1', name: 'read_failures', input: {} },
      ] };
      const text = finalOnly && valid ? JSON.stringify(reference) : 'invalid';
      return { stop_reason: 'end_turn', content: [{ type: 'text', text }] };
    };
    const run = await runAgent({ agent: 'triage', mode: 'live', provider: 'deepseek',
      stage: 'tools', packet: evidence }, { provider });
    assert.equal(run.budget.calls, 3);
    assert.equal(run.status, valid ? 'completed' : 'failed');
    if (!valid) assert.equal(run.result, null);
  }
});
