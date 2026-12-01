# Day 49 · Running agents in CI

Your overnight quote test failed. Before stand-up, open the run summary. What happened to the driver’s email, what evidence supports that conclusion, and who should act next?

## Run the exercise

1. Open **Actions → Day 49 · Meridian failure triage**. To launch your own run, fork the course repo, enable Actions on your fork and choose **Run workflow** on its default branch. You can also inspect the completed runs in the course repo.
2. Choose **email-loss** and **rules**. Open the finished red run. The same Playwright check from Day 47 entered the fictional driver's details and pressed Tab in two fresh browser contexts. The summary contains the classification and recommended next action.
3. Download **day49-browser** for screenshots, traces and the observed values. Download **day49-review** for the agent's decision and cited evidence IDs. Compare the expected address with the empty value in both attempts. A tester reviews the evidence before filing a defect.
4. Repeat with **email-loss** and **simulate-outage**. The exercise injects an HTTP 503 at the provider boundary, waits briefly and retries once. Read the manual next action in the summary. The browser failure and artifacts survive even when AI is unavailable.
5. Choose **fixed-form** and **rules**. The runner removes the seeded email-clearing line in a temporary copy of the form. The same check should pass twice. Triage is skipped and only the browser artifact is published.

| Form and review | Browser job | Agent evidence |
| --- | --- | --- |
| [Email loss / rules](https://github.com/TestAmplify/accelerate/actions/runs/46583955766) | Failed | Product defect with cited evidence and a next check |
| [Email loss / simulated outage](https://github.com/TestAmplify/accelerate/actions/runs/46583959862) | Failed | Analysis unavailable after two simulated attempts. Inspect the browser evidence. |
| [Fixed form / rules](https://github.com/TestAmplify/accelerate/actions/runs/46583963363) | Passed | Triage skipped |

The links above open verified course runs. Artifacts are retained for seven days. Run the exercise on your fork for fresh downloadable evidence.

The menu is manual so students control when a runner starts. In a team, the same failure-only review step can follow a scheduled nightly suite. Each run uses the local Meridian teaching fixture and fictional driver data. The required exercises make zero billable AI calls.

## Optional instructor run with DeepSeek

In a trusted fork, open **Settings → Secrets and variables → Actions**. Add the repository secret `DAY49_DEEPSEEK_API_KEY` and the repository variables `DAY49_DEEPSEEK_MODEL` and `DAY49_USD_PER_MILLION_CEILING`. Use the model your account supports and a conservative rate in USD per million tokens covering both uncached input and output for that model. Check your provider pricing before setting the ceiling. Choose **live** for a real request. The workflow supplies the key only to the live failure review.

The wrapper reserves an estimated worst-case cost before each attempt, with a five-US-cent ceiling per run at the configured rate. It counts the UTF-8 request bytes plus 512 tokens for framing, allows up to 600 output tokens, limits requests to 15 seconds each and retries a 429, 502, 503 or 504 once within the same budget. Invalid credentials, a missing rate, timeouts and invalid output go to manual review. The simulated 503 uses the same retry logic without contacting DeepSeek. The browser evidence stays in GitHub; the live provider receives the fictional evidence packet.

[Workflow](../.github/workflows/day49-triage.yml) · [Browser check](../qa-agent-lab/practice/day49/browser.mjs) · [Failure-only review](../qa-agent-lab/practice/day49/triage.mjs) · [Budget and retry logic](../qa-agent-lab/practice/day49/budget.mjs)
