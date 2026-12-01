import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { runAgent } from '../../lib/runner.mjs';
import { callDeepSeek } from '../../lib/provider.mjs';
import { budgetedFetch } from './budget.mjs';

const [browserDir, out, mode] = process.argv.slice(2);
if (!['rules','simulate-outage','live'].includes(mode)) throw new Error('Unknown analysis mode.');
const review = {mode, status:'unavailable', attempts:0, nextAction:'Open the browser evidence and review the first failed assertion manually.'};
let note;
try {
  // Browser startup and setup errors cannot supply assertion evidence.
  const packet = JSON.parse(await readFile(join(browserDir,'evidence.json'),'utf8'));
  let provider;
  if (mode !== 'rules') {
    const simulated = mode === 'simulate-outage';
    if (simulated) {
      process.env.DEEPSEEK_API_KEY = 'offline-simulation';
      process.env.DEEPSEEK_MODEL = 'offline-simulation';
    }
    const fetchImpl = budgetedFetch({
      transport:simulated ? async () => new Response(null,{status:503}) : fetch,
      pricePerMillion:simulated ? 1 : Number(process.env.DAY49_USD_PER_MILLION_CEILING),
      onAttempt:({attempt,reservedCents}) => { review.attempts=attempt; review.reservedCents=reservedCents; },
      pause,
    });
    provider = options => callDeepSeek({...options,fetchImpl});
  }
  const local = mode === 'rules';
  const run = await runAgent({agent:'triage',stage:local?'tools':'structured',mode:local?'rules':'live',
    provider:'deepseek',packet}, provider ? {provider} : {});
  if (run.status !== 'completed') throw new Error(run.error);
  Object.assign(review,{status:'completed',decision:run.result.classification,
    summary:run.result.summary,evidenceIds:run.result.evidenceIds,nextAction:run.result.nextChecks.join(' ')});
  await writeFile(join(out,'triage.json'),JSON.stringify(run,null,2));
} catch (error) {
  note = error.code === 'ENOENT' ? 'No completed browser evidence packet.' : error.message;
  review.reason = note;
}
await writeFile(join(out,'review.json'),JSON.stringify(review,null,2)+'\n');
const lines = ['## Day 49 · Morning QA handoff', '', 'Browser check: **failed**',
  'Analysis: **'+review.status+'** · '+mode, 'Provider attempts: '+review.attempts,
  ...(review.decision ? ['Decision: **'+review.decision+'**',review.summary,'Evidence: '+review.evidenceIds.join(', ')] : [note]),
  'Next action: '+review.nextAction];
console.log(lines.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY,lines.join('\n\n')+'\n');
