import { checks, criterion } from '../../lib/student-coverage.mjs';
import Exercise from './exercise';
export const metadata = {title:'Coverage Analysis Agent · Day 48 | QA Agent Lab'};
export default function Page() {
  return <Exercise checks={checks} criterion={criterion}/>;
}
