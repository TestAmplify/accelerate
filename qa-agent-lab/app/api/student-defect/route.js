import { z } from "zod";
import { assertSameOrigin } from "../../../lib/auth.mjs";
import { jsonBody, reply } from "../../../lib/http.mjs";
import { courseAccess, reserveStudentRun } from "../../../lib/student-triage.mjs";
import { reportEvidence, rulesReport, liveReport } from "../../../lib/student-defect.mjs";

export const maxDuration=60;
const schema=z.object({mode:z.enum(["rules","live"]), includeFinalStep:z.boolean(),courseCode:z.string().max(128).optional()}).strict();
export async function POST(request) {
  try { assertSameOrigin(request); } catch { return reply({error:"Open the exercise in the lab to submit."},403); }
  let input;
  try { input=schema.parse(await jsonBody(request)); } catch { return reply({error:"Choose the notes and report mode in the exercise."},400); }
  const packet=reportEvidence(input.includeFinalStep);
  if (input.mode==="rules") return reply({mode:"rules",draft:rulesReport(packet)});
  if (!courseAccess(input.courseCode)) return reply({error:"Enter the course access code from your instructor."},403);
  if (!process.env.DEEPSEEK_API_KEY || !process.env.DEEPSEEK_MODEL) return reply({error:"Live drafting is unavailable. You can use the practice rules."},503);
  try { await reserveStudentRun(); } catch(e) { return reply({error:e.status===429?"The class has used its live allowance. Try the practice rules.":"Could not reserve a live run. Please try later."},e.status===429?429:503); }
  try {
    return reply({mode:"live",draft:await liveReport(packet)});
  } catch {return reply({error:"The live report could not be verified against your notes. Retry or select the practice rules."},502);}
}
