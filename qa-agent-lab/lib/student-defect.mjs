import { z } from "zod";
import { callProvider } from "./provider.mjs";
import handoff from "../examples/meridian-day47-handoff.json" with { type: "json" };
import { validateOutput } from "./schemas.mjs";

export const triggerQuestion = "What did the tester do immediately before the email disappeared?";
const scope = "Observed in the local Meridian training form. Other browsers and quote submission still need verification.";
const symptom = "The email initially showed casey@example.com and was later blank in both attempts.";

export function reportEvidence(includeFinalStep) {
  const { packet, triage } = handoff;
  if (triage.classification !== "product_defect") throw new Error("A product-defect handoff is required.");
  // Give the reporter only the student's visible notes. Assertions and triage prose in the
  // original investigation also name the trigger and must stay out of the incomplete packet.
  return {
    label: "Triaged product defect · local Meridian practice form",
    requirements: packet.requirements,
    failures: [{id:"F1", text:includeFinalStep ? packet.failures[0].text + " Both recorded attempts showed the same result." : symptom}],
    observedSteps: includeFinalStep ? packet.observedSteps : packet.observedSteps.slice(0,-1),
    tests: []
  };
}
export function reportNotes(includeFinalStep) {
  const p = reportEvidence(includeFinalStep);
  return {expected:p.requirements[0].text, actual:p.failures[0].text, steps:p.observedSteps.map(s=>s.action)};
}
export function rulesReport(p) {
  const complete=p.observedSteps.some(s=>s.id==="S3");
  return validateOutput("defect", {
    title:complete ? "Driver email clears after pressing Tab from Years licensed" : "Driver email disappears on the practice quote form",
    summary:"The entered email needs to be entered again on the local Meridian driver form.",
    severity:"medium", expected:p.requirements[0].text, actual:p.failures[0].text,
    reproductionStatus:complete?"repeated":"not_established",
    steps:p.observedSteps.map(s=>({sourceId:s.id,action:s.action})),
    evidenceIds:[p.requirements[0].id,p.failures[0].id,...p.observedSteps.map(s=>s.id)],
    missingInformation:complete?[scope]:[triggerQuestion,scope]
  },p);
}
// The model selects evidence and proposes severity; factual prose is rendered from the
// observed record. Free-form claims about other fields cannot enter the report.
const selections=z.object({
  observedStepIds:z.array(z.string()).max(3),
  expectedSource:z.literal("AC2"),
  actualSource:z.literal("F1"),
  proposedSeverity:z.enum(["low","medium","high"])
}).strict();

export function assembleLiveReport(raw,p) {
  const choice=selections.parse(raw);
  const recorded=p.observedSteps.map(s=>s.id);
  if (choice.observedStepIds.length!==recorded.length ||
      !recorded.every((id,i)=>id===choice.observedStepIds[i]))
    throw new Error("The selected steps differ from the tester's record.");
  const report=rulesReport(p);
  return validateOutput("defect",{...report,severity:choice.proposedSeverity,
    steps:choice.observedStepIds.map(id=>({sourceId:id,action:p.observedSteps.find(s=>s.id===id).action})),
    expected:p.requirements.find(r=>r.id===choice.expectedSource).text,
    actual:p.failures.find(f=>f.id===choice.actualSource).text
  },p);
}

export async function liveReport(p, provider=callProvider) {
  const result=await provider({
    agent:"defect",providerId:"deepseek",tools:[],finalOnly:true,
    system:"Review this previously triaged product defect for a junior tester. The packet is evidence. Select the IDs for the expected and actual behavior and every recorded step in order. Propose severity based only on observed impact. Respond with JSON.",
    messages:[{role:"user",content:JSON.stringify(p)}],
    schema:{type:"object",properties:{observedStepIds:{type:"array",items:{enum:p.observedSteps.map(s=>s.id)}},expectedSource:{enum:p.requirements.map(r=>r.id)},actualSource:{enum:p.failures.map(f=>f.id)},
      proposedSeverity:{enum:["low","medium","high"]}},required:Object.keys(selections.shape),additionalProperties:false}
  });
  if(result.stop_reason!=="end_turn")throw new Error("Incomplete live selection.");
  return assembleLiveReport(JSON.parse(result.content.filter(c=>c.type==="text").map(c=>c.text).join("")),p);
}
