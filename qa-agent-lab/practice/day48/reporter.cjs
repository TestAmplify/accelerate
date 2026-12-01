const fs = require('node:fs');
const path = require('node:path');

class CoverageEvidence {
  runs = {};
  onTestEnd(test, result) {
    const source = fs.readFileSync(test.location.file, 'utf8').split(/\r?\n/);
    const assertions = [];
    function collect(steps) {
      for (const step of steps) {
        if (step.category === 'expect') {
          const line = step.location.line;
          const code = source[line - 1].trim();
          const id = code.match(/, '([a-z-]+)'\)\./)?.[1];
          if (!id) throw new Error('Give each assertion its traceability ID.');
          const error = step.error?.message?.replace(/\x1b\[[0-9;]*m/g, '');
          const received = error?.match(/Received(?: string)?:\s*("[^"\n]*")/i)?.[1];
          assertions.push({ id, line, code, status: error ? 'failed' : 'passed',
            ...(received !== undefined ? { received: JSON.parse(received) } : {}) });
        }
        collect(step.steps);
      }
    }
    collect(result.steps);
    this.runs[test.parent.project().name] = { status: result.status, assertions };
  }
  onEnd() {
    // Never publish evidence from a partial run or a browser startup error.
    const { baseline, email, name } = this.runs;
    if (baseline?.status !== 'passed' || baseline.assertions.length !== 1 ||
        email?.assertions.length !== 2 || name?.assertions.length !== 2 ||
        ![email, name].every(run => ['passed','failed'].includes(run.status) &&
          (run.status === 'passed' || run.assertions.some(a => a.status === 'failed')))) return;
    fs.writeFileSync(path.resolve(__dirname, '../../examples/meridian-day48-runs.json'),
      JSON.stringify(this.runs, null, 2) + '\n');
  }
}
module.exports = CoverageEvidence;
