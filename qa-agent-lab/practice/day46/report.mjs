import { stripVTControlCharacters } from 'node:util';
import { packetSchema } from '../../lib/schemas.mjs';

const openForm = 'Open the Meridian driver form';
const fillFields = 'Enter name, email, age and years licensed';
const checkButton = 'Check the Continue button';
const testTitle = 'AC2 — Continue after entering the four driver fields';

// Only pass the classroom facts onward. Paths, HTML, screenshots, trace files,
// entered values and unrecognized log text belong in the local report.
export function readOutcome(report, exitCode, requirement) {
  const [suite] = report.suites;
  const spec = suite?.specs?.[0];
  const test = spec?.tests?.[0];
  const attempt = test?.results?.[0];
  if (report.errors?.length !== 0 || report.suites.length !== 1 ||
      suite.file !== 'quote.spec.cjs' || suite.suites?.length || suite.specs.length !== 1 ||
      spec.title !== testTitle || spec.tests.length !== 1 || test.expectedStatus !== 'passed' ||
      test.results.length !== 1 || attempt.retry !== 0) {
    throw new Error('Expected one completed Day 46 check. Inspect playwright.json.');
  }
  if (test.status === 'expected' && attempt.status === 'passed' && exitCode === 0) return null;
  if (exitCode === 0 || test.status !== 'unexpected' || !['failed', 'timedOut'].includes(attempt.status)) {
    throw new Error('The exit code and report do not establish a Day 46 test failure.');
  }

  const steps = attempt.steps || [];
  const completed = [];
  for (const step of steps) {
    if (step.error) break;
    if ([openForm, fillFields].includes(step.title)) completed.push(step.title);
  }
  const failedStep = steps.find(s => s.error);
  const message = stripVTControlCharacters(attempt.error?.message || '').split('Call log:')[0];
  const selector = "getByRole('button', { name: 'Continue', exact: true })";
  let observation = 'The run failed without a recognized Continue state comparison.';
  const assertions = [];
  const states = message.match(/^Expected:\s*(enabled|disabled)\s*\nReceived:\s*(enabled|disabled)\s*$/m);
  if (failedStep?.title === checkButton && states &&
      message.split('\n').some(line => line.replace(/^Locator:\s*/, '') === selector)) {
    const [, expected, actual] = states;
    observation = `Continue: assertion expected ${expected}; browser received ${actual}.`;
    const matcher = expected === 'enabled' ? 'toBeEnabled' : 'toBeDisabled';
    if (message.includes(`expect(locator).${matcher}() failed`)) {
      assertions.push({ requirementId: 'AC2', text: `expect(Continue).${matcher}()` });
      completed.push(`Playwright inspected Continue on step 1 and received ${actual}.`);
    }
  } else if (/net::ERR_(?:NAME_NOT_RESOLVED|INTERNET_DISCONNECTED|CONNECTION_REFUSED)|Executable doesn't exist/.test(message)) {
    observation = 'The browser could not launch or connect to the training site.';
  }
  return packetSchema.parse({
    label: 'Day 46 · Meridian quote check',
    requirements: [requirement],
    failures: [{ id: 'F1', text: observation }],
    observedSteps: completed.map((action, index) => ({ id: 'S' + (index + 1), action })),
    tests: [{ id: 'T1', title: testTitle, assertions, runStatus: 'failed' }],
  });
}
