import { z } from 'zod';
import { assertSameOrigin } from '../../../lib/auth.mjs';
import { jsonBody, reply } from '../../../lib/http.mjs';
import { courseAccess, reserveStudentRun } from '../../../lib/student-triage.mjs';
import { analyzeCoverage, reviewCoverage } from '../../../lib/student-coverage.mjs';

export const maxDuration = 60;
const inputSchema = z.object({
  variant:z.enum(['baseline','email','name']), live:z.boolean(), courseCode:z.string().max(128).optional(),
}).strict();

export async function POST(request) {
  try { assertSameOrigin(request); } catch { return reply({error:'Open the exercise in the lab to submit.'},403); }
  let input;
  try { input = inputSchema.parse(await jsonBody(request)); }
  catch { return reply({error:'Choose a Day 48 test run.'},400); }
  if (!input.live) return reply({report:analyzeCoverage(input.variant), mode:'Practice rules'});
  if (!courseAccess(input.courseCode)) return reply({error:'Enter the course access code from your instructor.'},403);
  if (!process.env.DEEPSEEK_MODEL || !process.env.DEEPSEEK_API_KEY)
    return reply({error:'Live review is unavailable. You can still use the practice rules.'},503);
  try { await reserveStudentRun(); }
  catch (e) { return reply({error:'Live allowance unavailable. You can still use the practice rules.'},e.status===429?429:503); }
  try { return reply({report:await reviewCoverage(input.variant), mode:'Verified DeepSeek review'}); }
  catch { return reply({error:'Could not verify the live review. Retry or use the practice rules.'},502); }
}
