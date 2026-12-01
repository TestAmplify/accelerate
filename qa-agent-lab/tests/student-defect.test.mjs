import test from "node:test";
import assert from "node:assert/strict";
import { reportEvidence, rulesReport, assembleLiveReport } from "../lib/student-defect.mjs";
import { studentPacket } from "../lib/student-triage.mjs";
import { runAgent } from "../lib/runner.mjs";
test("Day 47 handoff starts from the two triaged browser failures", async()=>{
  const packet=studentPacket({source:"retention"});
  const run=await runAgent({agent:"triage",mode:"rules",stage:"tools",packet});
  assert.equal(run.result.classification,"product_defect");
  assert.equal(packet.tests.filter(x=>x.runStatus==="failed").length,2);
});
test("withholding the last note also removes indirect clues from reporter input",()=>{
  const p=reportEvidence(false);
  assert.doesNotMatch(JSON.stringify(p),/\btab\b|blur|leaving/i);
  const d=rulesReport(p);assert.equal(d.steps.length,2);assert.equal(d.reproductionStatus,"not_established");
  assert.match(d.missingInformation[0],/immediately before/i);
  assert.throws(()=>assembleLiveReport({observedStepIds:["S1","S2","S3"],expectedSource:"AC2",actualSource:"F1",proposedSeverity:"medium"},p));
});
test("attaching the verified note supplies the precise action and source",()=>{
  const p=reportEvidence(true),d=rulesReport(p);
  assert.equal(d.steps.length,3);assert.match(d.steps.at(-1).action,/press Tab/);
  assert.equal(d.reproductionStatus,"repeated");
  const choice={observedStepIds:["S1","S2","S3"],expectedSource:"AC2",actualSource:"F1",proposedSeverity:"medium"};
  assert.deepEqual(assembleLiveReport(choice,p),d);
  assert.throws(()=>assembleLiveReport({...choice,actual:"Continue stayed disabled"},p));
});
