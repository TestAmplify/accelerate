import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { dirname, basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkQuote } from './check-quote.mjs';
import { practiceLabel, practicePacket } from '../../lib/day47.mjs';
import { runAgent } from '../../lib/runner.mjs';
import { saveRun } from '../../lib/store.mjs';

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), '../..'));
if (process.env.UPSTASH_REDIS_REST_URL || process.env.VERCEL) throw new Error('Use the local lab store.');
const root = resolve('artifacts/day47');
await mkdir(root, {recursive:true});
const directory = await mkdtemp(join(root,'run-'));
const report = await checkQuote({url:new URL('./quote.html',import.meta.url).href, directory, label:practiceLabel});
const packet = practicePacket(report, basename(directory));
if (packet) {
  process.exitCode = 1; // Keep the failed test visible even when triage succeeds.
  await writeFile(join(directory,'evidence.json'), JSON.stringify(packet,null,2)+'\n');
  const run = await runAgent({agent:'workflow', mode:'rules', stage:'tools', packet});
  await writeFile(join(directory,'workflow.json'), JSON.stringify(run,null,2)+'\n');
  if (run.status !== 'completed') throw new Error(run.error);
  await saveRun(run);
  console.log(run.result.triage.classification, '→', run.result.defect?.title || run.result.handoff);
  if (run.result.defect) {
    await writeFile(join(directory,'draft.json'),JSON.stringify(run.result.defect,null,2)+'\n');
    console.log('Draft ready. Open Agent workspace → Recent runs → Triage to Report → Request review.');
  }
} else console.log('Both checks passed. Failure triage skipped.');
console.log(directory);
