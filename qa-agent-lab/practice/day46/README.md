# Day 46 · Investigate a failed Meridian check

A failed automation run lands in your queue. Before opening a bug, compare what the test expected, what the browser observed, and what the team actually asked for.

Use Node 24. From the qa-agent-lab folder, install the lab and browser dependencies once. An internet connection to Meridian is required. The exercise runs locally with fictional driver details and requires no account or API key.

```sh
npm ci
cd practice/day46
npm ci
npx playwright install chromium
```

1. Open `tests/quote.spec.cjs`. In the final assertion change `toBeEnabled()` to `toBeDisabled()`. Save and run `npm test` in this folder.
2. Read **Expected** and **Received** in your terminal. Open the printed run folder. The HTML report, screenshot and trace show the actual browser failure. The evidence packet contains only the recognized lesson steps, assertion and criterion. The local rules in the Failure Triage Agent compare those observations with Week 1 AC2. The test remains failed.
3. Ask which side conflicts with AC2. Once the four fields are entered, AC2 expects Continue to be enabled. If the browser agrees, repair the test by changing its final assertion back to `toBeEnabled()`.
4. Save and run the same `npm test` command. A pass prints **failure triage skipped**. Both runs retain their own report under `qa-agent-lab/artifacts/day46`. Find the decision in the failed run's `triage.json`, or start the lab and select it under **Recent runs**.

This exercise checks the Continue button. Value retention is another check in AC2. An unfamiliar failure goes to a person for investigation. The local rules call three read-only evidence tools and make zero model calls.

**Optional instructor run.** With DeepSeek already configured privately in the lab, `npm test -- --live` sends the sanitized failure packet through the same agent’s evidence tools. The trace and screenshot stay local. Provider errors are reported separately. Both modes keep the original test exit status on failure.
