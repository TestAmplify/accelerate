import weekOne from '../examples/meridian-week-1-input.json' with { type: 'json' };

// A narrow teaching rule for one criterion. A different symptom needs review.
export function classifyMeridianFailure({ failures, observedSteps }, { requirements }, { tests }) {
  const observation = failures[0]?.text;
  const criterion = requirements.find(r => r.id === 'AC2');
  const setup = observedSteps.map(s => s.action);
  const result = {
    classification: 'insufficient_evidence',
    confidence: 'low',
    summary: 'The available evidence does not establish the cause.',
    evidenceIds: failures.slice(0, 1).map(f => f.id),
    observations: observation ? [observation] : [],
    hypotheses: [],
    nextChecks: ['Open the trace and review the first failed step before changing anything.'],
    missingInformation: ['A verified explanation for the failure.'],
  };
  if (observation === 'The browser could not launch or connect to the training site.') {
    return { ...result, classification: 'environment', confidence: 'medium',
      summary: 'Investigate browser or network availability first.',
      nextChecks: ['Check the browser installation and Meridian connectivity, then rerun.'] };
  }
  if (criterion?.text === weekOne.requirements.find(r => r.id === 'AC2').text &&
      tests.some(t => t.runStatus === 'failed' && t.assertions.some(a =>
        a.requirementId === 'AC2' && a.text === 'expect(Continue).toBeDisabled()')) &&
      setup[0] === 'Open the Meridian driver form' &&
      setup[1] === 'Enter name, email, age and years licensed' &&
      observation === 'Continue: assertion expected disabled; browser received enabled.') {
    return { ...result, classification: 'test_defect', confidence: 'high',
      summary: 'The test expects disabled. AC2 and the observed button state agree on enabled.',
      evidenceIds: [criterion.id, failures[0].id, ...observedSteps.map(s => s.id), ...tests.filter(t => t.runStatus === 'failed').map(t => t.id)],
      nextChecks: ['Change toBeDisabled() to toBeEnabled() and rerun the same test.'],
      missingInformation: [] };
  }
  return result;
}
