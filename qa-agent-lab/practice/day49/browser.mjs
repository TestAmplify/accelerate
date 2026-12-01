import { appendFile, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkQuote } from '../day47/check-quote.mjs';
import { practiceLabel, practicePacket } from '../../lib/day47.mjs';

process.chdir(fileURLToPath(new URL('../..', import.meta.url)));
const scenario = process.argv[2];
if (!['email-loss', 'fixed-form'].includes(scenario)) throw new Error('Choose email-loss or fixed-form.');
// Keep the Day 47 evidence paths in the triage packet valid.
await mkdir('artifacts/day47', {recursive:true});
const folder = await mkdtemp('artifacts/day47/run-');
const analysis = join('artifacts/day49', basename(folder));
await mkdir(analysis, {recursive:true});
if (process.env.GITHUB_OUTPUT) {
  await appendFile(process.env.GITHUB_OUTPUT, `browser=${folder}\nanalysis=${analysis}\n`);
}
let form = fileURLToPath(new URL('../day47/quote.html', import.meta.url));
if (scenario === 'fixed-form') {
  const html = await readFile(form, 'utf8');
  const defect = "if (form.elements.years.value) form.elements.email.value = '';";
  if (html.split(defect).length !== 2) throw new Error('Check the practice fixture before building the control.');
  form = join(folder, 'fixed-form.html');
  await writeFile(form, html.replace(defect, '// Fixed practice copy: keep the email on blur.'));
}
const report = await checkQuote({url:pathToFileURL(resolve(form)).href, directory:folder, label:practiceLabel});
const packet = practicePacket(report, basename(folder));
if (packet) {
  await writeFile(join(folder,'evidence.json'), JSON.stringify(packet,null,2));
  console.error('FAIL · The email retention comparison failed. Keep this browser result red.');
  process.exitCode = 1;
} else {
  console.log('PASS · Both browser checks passed. Failure triage skipped.');
}
console.log('Browser evidence:', folder);
