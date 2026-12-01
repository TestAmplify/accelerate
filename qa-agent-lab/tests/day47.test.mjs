import test from 'node:test';
import assert from 'node:assert/strict';
import { practiceLabel, practicePacket, steps, fixture } from '../lib/day47.mjs';
import { runAgent } from '../lib/runner.mjs';

function report(values) {
  return {label:practiceLabel, browser:'Chromium', attempts:values.map((actual,i) => ({
    attempt:i+1, actual, expected:fixture.email, steps,
    status: actual===fixture.email ? 'passed' : 'failed',
    screenshots:['attempt-'+(i+1)+'/form.png'], trace:'attempt-'+(i+1)+'/trace.zip',
  }))};
}
const workflow = packet => runAgent({agent:'workflow', mode:'rules', stage:'tools', packet});
test('only a repeatable practice defect reaches the report agent through read_handoff', async () => {
  const run = await workflow(practicePacket(report(['','']), 'run-example'));
  assert.equal(run.status, 'completed');
  assert.deepEqual(run.trace.find(e => e.name === 'read_handoff').result.triage, run.result.triage);
  assert.equal(run.result.defect.reproductionStatus, 'repeated');
  assert.deepEqual(run.result.defect.steps.map(s => s.action), steps);
  assert.equal(run.budget.calls,0);
});
test('a pass skips triage and a mixed reproduction stops before the report agent', async () => {
  assert.equal(practicePacket(report([fixture.email,fixture.email]),'run-example'),null);
  const run = await workflow(practicePacket(report(['',fixture.email]),'run-example'));
  assert.equal(run.result.triage.classification,'insufficient_evidence');
  assert.equal(run.result.defect,null);
  assert.ok(!run.trace.some(e => e.agent==='defect'));
});
