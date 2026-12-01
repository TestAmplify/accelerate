import {reportNotes} from "../../lib/student-defect.mjs";
import Exercise from "./exercise";
export const metadata={title:"Defect Report Agent · Day 47-B | QA Agent Lab"};
export default function Page() {
  const notes=reportNotes(false);
  const complete=reportNotes(true);
  return <Exercise notes={notes} verifiedStep={complete.steps.at(-1)} verifiedOutcome={complete.actual}/>;
}
