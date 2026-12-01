import weekOne from '../examples/meridian-week-1-input.json' with { type: 'json' };

export const fixture = { name: 'Casey Example', email: 'casey@example.com', age: '35', years: '10' };
export const steps = [
  'Open the driver form on step 1.',
  'Enter Casey Example in Driver name and casey@example.com in Email.',
  'Enter 35 in Driver age and 10 in Years licensed, then press Tab.',
];
const label = 'Day 47 · Meridian local practice fixture';
const criterion = weekOne.requirements.find(r => r.id === 'AC2');
const assertion = 'Email should still show casey@example.com after leaving Years licensed.';
const symptom = 'The email initially matched casey@example.com. After Tab the visible Email field contained an empty string.';
const matches = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

export function practicePacket(report, folder) {
  if (report.label !== label || !/^run-[a-zA-Z0-9]+$/.test(folder))
    throw new Error('Use the labeled local fixture and its run folder.');
  const attempts = report.attempts;
  if (attempts.length !== 2 || !attempts.every((a,i) => a.attempt === i+1 && matches(a.steps, steps) && a.expected === fixture.email))
    throw new Error('Expected two completed, independent Day 47 attempts.');
  if (attempts.every(a => a.status === 'passed' && a.actual === fixture.email)) return null;
  const failures = attempts.filter(a => a.status === 'failed').map(a => ({
    id: 'F' + a.attempt, text: a.actual === '' ? symptom : 'The email comparison failed with a different value.',
  }));
  if (!failures.length) throw new Error('Inconsistent assertion and browser observations.');
  const tests = attempts.map(a => ({id: 'T' + a.attempt, title: 'Email retention · fresh browser context ' + a.attempt,
    assertions: [{requirementId: 'AC2', text: assertion}], runStatus: a.status}));
  const files = attempts.flatMap(a => [...a.screenshots, a.trace]);
  failures.push({id:'ENV', text: `Local Meridian practice fixture, ${report.browser}. Evidence folder: artifacts/day47/${folder}/. Files: ${files.join(', ')}.`});
  return {label, requirements:[criterion], failures, observedSteps:steps.map((action,i) => ({id:'S'+(i+1),action})), tests};
}

// Only recognize a repeated empty-field observation with the correct assertion.
export function classifyPracticeRetention(packet) {
  const ids = packet.failures.map(f=>f.id);
  if (packet.label !== label || packet.requirements.find(r=>r.id==='AC2')?.text !== criterion.text ||
      !matches(packet.observedSteps.map(s=>s.action), steps) ||
      !['F1','F2'].every(id=>packet.failures.some(f=>f.id===id && f.text===symptom)) ||
      !ids.includes('ENV') || !['T1','T2'].every(id=>packet.tests.some(t=>t.id===id &&
        t.runStatus==='failed' && t.assertions.some(a=>a.requirementId==='AC2' && a.text===assertion)))) return null;
  return {classification:'product_defect', confidence:'high',
    summary:'Both fresh contexts lost the email after Tab. The practice form violates the AC2 value-retention requirement.',
    evidenceIds:['AC2','F1','F2','S1','S2','S3','T1','T2','ENV'], observations:[symptom],
    hypotheses:[], nextChecks:['Review both browser traces and the expected and actual results, then decide whether to approve the practice report.'],
    missingInformation:[]};
}

export function draftPracticeDefect(readings) {
  const triage=readings.read_handoff.triage;
  if (triage?.classification!=='product_defect') throw new Error('A product-defect decision is required.');
  const {failures,observedSteps}=readings.read_failures;
  return {title:'[Meridian practice] Email clears after leaving Years licensed',
    summary:'Entering valid driver details causes email re-entry. ' + failures.find(f=>f.id==='ENV').text,
    expected:readings.read_requirements.requirements.find(r=>r.id==='AC2').text,
    actual:symptom, severity:'medium', reproductionStatus:'repeated',
    steps:observedSteps.map(s=>({sourceId:s.id,action:s.action})), evidenceIds:triage.evidenceIds,
    missingInformation:['Scope is the local training fixture. Other browsers and downstream quote submission were not tested.']};
}
export const practiceLabel = label;
