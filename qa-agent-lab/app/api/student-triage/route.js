import { assertSameOrigin } from "../../../lib/auth.mjs";
import { jsonBody, reply } from "../../../lib/http.mjs";
import { callProvider } from "../../../lib/provider.mjs";
import { runAgent } from "../../../lib/runner.mjs";
import { courseAccess, reserveStudentRun, studentInput, studentPacket } from "../../../lib/student-triage.mjs";
export const maxDuration = 60;
export async function POST(request) {
  try { assertSameOrigin(request); } catch { return reply({error:"Open the exercise in the lab to submit."},403); }
  let input;
  try { input = studentInput.parse(await jsonBody(request)); }
  catch { return reply({error:"Enter a failure and keep each field under 2,501 characters."},400); }
  if (input.mode === "live") {
    if (!courseAccess(input.courseCode)) return reply({error:"Enter the course access code from your instructor."},403);
    if (!process.env.DEEPSEEK_API_KEY || !process.env.DEEPSEEK_MODEL) return reply({error:"Live analysis is unavailable. Try the Meridian rules example."},503);
    try { await reserveStudentRun(); } catch (e) {
      return reply({error:e.status===429 ? e.message : "The live allowance could not be reserved. Please try later."},e.status===429?429:503);
    }
  }
  try {
    const run = await runAgent({agent:"triage",provider:"deepseek",mode:input.mode,
      stage:input.mode==="rules"?"tools":"structured",packet:studentPacket(input)}, {provider: options => callProvider({...options, system: options.system + " Write for a first-time tester. Use one short sentence for the summary, up to two concrete observations, and one immediately actionable next check. Where evidence is missing, ask at most two short questions. Use plain English and avoid schema terminology."})});
    if (run.status!=="completed") throw new Error("Incomplete");
    return reply({mode:input.mode,result:run.result});
  } catch { return reply({error:"Analysis did not complete. Your input is still here. You can retry or use the Meridian rules example."},502); }
}
