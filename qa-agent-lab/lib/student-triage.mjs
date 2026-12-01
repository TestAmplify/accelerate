import { timingSafeEqual, createHash } from "node:crypto";
import { z } from "zod";
import { list, put } from "@vercel/blob";
import { reserveRun } from "./store.mjs";
import meridian from "../examples/meridian-day46-failure.json" with { type: "json" };

import retention from "../examples/meridian-day47-handoff.json" with { type: "json" };

const failureText = z.string().trim().min(1).max(2500);
export const studentInput = z.discriminatedUnion("source", [
  z.object({ source: z.literal("meridian"), mode: z.enum(["rules","live"]), courseCode: z.string().max(128).optional() }).strict(),
  z.object({ source: z.literal("retention"), mode: z.literal("rules") }).strict(),
  z.object({ source: z.literal("paste"), mode: z.literal("live"), failure: failureText, expected: z.string().trim().max(2500), courseCode: z.string().max(128).optional() }).strict()
]);

export function studentPacket(input) {
  if (input.source === "retention") return retention.packet;
  if (input.source === "meridian") return meridian;
  return {
    label: "Student failure", failures: [{ id: "F1", text: input.failure }],
    requirements: input.expected ? [{ id: "R1", text: input.expected, risk: "medium" }] : [],
    observedSteps: [], tests: []
  };
}
export function courseAccess(code) {
  const secret = process.env.TRIAGE_COURSE_CODE;
  if (!secret || !code) return false;
  const hash = value => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(code), hash(secret));
}
export async function reserveStudentRun() {
  if (!process.env.VERCEL || process.env.UPSTASH_REDIS_REST_URL) return reserveRun();
  // Each successful request claims a unique numbered slot. Only the UTC day and slot are stored.
  const limit = Math.min(100, Math.max(1, Number(process.env.MAX_RUNS_PER_DAY) || 30));
  const prefix = "student-triage/" + new Date().toISOString().slice(0,10) + "/";
  for (let attempt = 0; attempt < 5; attempt++) {
    const {blobs} = await list({prefix, limit:100});
    if (blobs.length >= limit) throw Object.assign(new Error("The class has used today’s live analyses. The Meridian practice example is still available."), {status:429});
    try {
      await put(prefix + (blobs.length + 1), "1", {access:"private", addRandomSuffix:false, allowOverwrite:false});
      return;
    } catch (error) {
      if (!/already exists|already_exists|overwrite/i.test(error.message)) throw error;
    }
  }
  throw Object.assign(new Error("Several students are analyzing at once. Please try again."), {status:429});
}
