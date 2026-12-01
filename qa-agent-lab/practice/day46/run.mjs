import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runAgent } from '../../lib/runner.mjs';
import { reserveRun, saveRun } from '../../lib/store.mjs';
import { readOutcome } from './report.mjs';

const practice = fileURLToPath(new URL('.', import.meta.url));
const lab = resolve(practice, '../..');
const args = process.argv.slice(2);
const live = args.length === 1 && args[0] === '--live';
if (args.length && !live) throw new Error('Use npm test or npm test -- --live.');
process.chdir(lab);
const root = resolve('artifacts/day46');
await mkdir(root, { recursive: true });
const directory = await mkdtemp(join(root, 'run-'));
const save = (name, data) => writeFile(join(directory, name), JSON.stringify(data, null, 2) + '\n');
const cli = createRequire(import.meta.url).resolve('@playwright/test/cli');
const browser = spawnSync(process.execPath, [cli, 'test'], {
  cwd: practice, stdio: 'inherit', env: { ...process.env, DAY46_RESULT_DIR: directory },
});
const exitCode = browser.status ?? 1;
process.exitCode = exitCode;
const summary = { browserExitCode: exitCode, analysis: 'unavailable' };
try {
  if (browser.error || browser.signal) throw new Error('Playwright could not finish normally.');
  const report = JSON.parse(await readFile(join(directory, 'playwright.json'), 'utf8'));
  const criteria = JSON.parse(await readFile('examples/meridian-week-1-input.json', 'utf8'));
  const packet = readOutcome(report, exitCode, criteria.requirements.find(r => r.id === 'AC2'));
  if (!packet) {
    summary.analysis = 'skipped';
    console.log('PASS — failure triage skipped.');
  } else {
    await save('evidence.json', packet);
    if (live) {
      try { process.loadEnvFile('.env.local'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    }
    if (process.env.UPSTASH_REDIS_REST_URL || process.env.VERCEL)
      throw new Error('Run this exercise with the local lab store.');
    if (live) await reserveRun();
    const run = await runAgent({ agent: 'triage', mode: live ? 'live' : 'rules',
      provider: 'deepseek', stage: 'tools', packet });
    await save('triage.json', run);
    if (run.status !== 'completed') throw new Error(run.error);
    await saveRun(run);
    Object.assign(summary, { analysis: 'completed', runId: run.id,
      mode: run.mode, decision: run.result.classification });
    console.log(`TRIAGE (${run.mode}): ${run.result.classification}\n${run.result.summary}\nNext: ${run.result.nextChecks.join(' ')}`);
  }
} catch (error) {
  summary.reason = error.message;
  console.error('Analysis unavailable:', error.message);
  process.exitCode = exitCode || 1;
} finally {
  await save('outcome.json', summary);
  console.log('Run evidence:', directory);
}
