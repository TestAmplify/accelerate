# Day 48 · Coverage Analysis Agent

Open [the hosted exercise](https://rtqa-qa-agent-lab.vercel.app/coverage-analysis) and select **Analyze baseline coverage**. Pick one assertion, compare the risk list and inspect the line of test code. Use **Return to baseline** to try the other choice.

The baseline checks Continue before Tab. Each alternate run adds one value assertion after Tab on the same Day 47 practice form. The email assertion exposes the seeded regression. The driver-name assertion passes. The exercise maps these three parts of Week 1 AC2 to executed assertion steps. A failing assertion still covers the behavior it checks.

## Reproduce the saved browser evidence

From the QA Agent Lab directory, install the shared Day 46 test dependency and Chromium, then run the three variants.

```sh
npm ci --prefix practice/day46
practice/day46/node_modules/.bin/playwright install chromium
practice/day46/node_modules/.bin/playwright test -c practice/day48/playwright.config.cjs
```

With Chrome already installed, prefix the last command with `PW_CHANNEL=chrome`. Expect two passing runs and one failing email run (exit code 1). The reporter writes the actual assertions, source lines and outcomes to `examples/meridian-day48-runs.json`. The hosted lab analyzes that saved evidence. Its practice mode needs no account or key. The optional DeepSeek review uses the course's shared access code.
