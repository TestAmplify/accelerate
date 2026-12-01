import runs from '../examples/meridian-day48-runs.json' with { type: 'json' };
import weekOne from '../examples/meridian-week-1-input.json' with { type: 'json' };
import { callProvider } from './provider.mjs';

export const criterion = weekOne.requirements.find(item => item.id === 'AC2').text;
export const checks = [
  { id: 'continue-ready', label: 'Continue enables with four valid driver details', risk: 'High',
    reason: 'If Continue stays disabled, a driver with valid details cannot advance.' },
  { id: 'email-retained', label: 'Email stays filled after leaving Years licensed', risk: 'High',
    reason: 'In Day 47 the practice form erased a required email in two runs. The driver had to enter it again before continuing.' },
  { id: 'name-retained', label: 'Driver name stays filled after leaving Years licensed', risk: 'Medium',
    reason: 'Losing the name would also force re-entry. The earlier practice runs retained it, so the known email regression takes priority.' },
];
const priority = { High: 1, Medium: 2, Low: 3 };

export function analyzeCoverage(variant) {
  const run = runs[variant];
  const rows = checks.map(check => ({
    ...check, assertion: run.assertions.find(assertion => assertion.id === check.id) || null,
  }));
  const gaps = rows.filter(row => !row.assertion).sort((a,b) => priority[a.risk] - priority[b.risk]);
  return { status: run.status, rows, gaps, asserted: rows.length - gaps.length };
}

// Let the optional model independently match the code to the checks and order
// the open risks. Only display a review that agrees with the actual run evidence.
export async function reviewCoverage(variant) {
  const report = analyzeCoverage(variant);
  const properties = {
    assertedIds: { type: 'array', items: {type:'string'} },
    rankedGapIds: { type: 'array', items: {type:'string'} },
  };
  const result = await callProvider({
    agent:'coverage', providerId:'deepseek', tools:[], finalOnly:true,
    system:'Review this small QA suite. Match executed assertions to check IDs, even when a check failed. Sort remaining gaps by the supplied business priority, high first. Return JSON with assertedIds in execution order and rankedGapIds in priority order.',
    messages:[{role:'user',content:JSON.stringify({criterion,checks,run:runs[variant]})}],
    schema:{type:'object',properties,required:Object.keys(properties),additionalProperties:false},
  });
  if (result.stop_reason !== 'end_turn') throw new Error('Incomplete review.');
  const review = JSON.parse(result.content.filter(c => c.type === 'text').map(c => c.text).join(''));
  const matches = (actual, expected) => JSON.stringify(actual) === JSON.stringify(expected);
  if (!matches(review.assertedIds, runs[variant].assertions.map(a => a.id)) ||
      !matches(review.rankedGapIds, report.gaps.map(g => g.id))) throw new Error('Review differs from evidence.');
  return report;
}
