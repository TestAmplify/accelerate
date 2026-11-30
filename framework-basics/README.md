# Framework basics: one quote request

This is the VS Code exercise from the **Understand the Playwright Framework** walkthrough. Use it alongside the [live Playwright Framework Guide](https://playwright-framework-guide.vercel.app/). Compare the inline test with the organized version, then use the report to explain what both tests checked.

Start with basic JavaScript and your first Playwright test. This exercise shows how the same behavior can be expressed with all steps together or through reusable screen actions and data examples.

This is a fictional classroom form. It does not connect to Meridian, save a quote, or send a request to a business.

## Agreed classroom behavior

Submitting the non-empty customer name Maya displays `Quote request received for Maya.` The same format applies to Jordan and other non-empty example names. The tests check that confirmation. Validation, pricing, persistence, authentication, and full quote rules are outside this exercise.

## Open and install

From your copy of the Accelerate repository, open the `framework-basics` folder in VS Code. Choose **Terminal → New Terminal** and check that the terminal is in that folder. Use Node.js 24 LTS and run each command separately:

```sh
node --version
npm ci
npx playwright install chromium
```

The first installation needs internet. The tests then run against the included local app. No credentials or separate server launch are needed.

## First, one readable test

Open `tests/quote-inline.spec.ts`. Explain the scenario name, the built-in `page` fixture, the input action, the button action, and the final assertion.

```sh
npm test -- tests/quote-inline.spec.ts
```

Expected: **1 passed**. Playwright starts and stops the supplied local server on port 4174. A click is an action; `toHaveText()` checks the expected confirmation.

## Then, separate responsibilities

Read these files in order:

| File                   | Question it answers                                    |
| ---------------------- | ------------------------------------------------------ |
| `pages/QuotePage.ts`   | How do we interact with this screen?                   |
| `data/quoteCases.ts`   | Which input examples and expectations do we use?       |
| `tests/quote.spec.ts`  | What behavior does each scenario check?                |
| `playwright.config.ts` | Where and how do we run, and what evidence do we keep? |

`class` groups related actions. The constructor receives the browser page. `: string` describes the input type. `async` and `await` let asynchronous browser work complete in order. The `for…of` loop registers one test per data example.

```sh
npm test -- tests/quote.spec.ts
```

Expected: **2 passed**, one for Maya and one for Jordan. The test keeps the business assertion visible; `QuotePage` holds reusable screen interactions. A button-name change can be updated in that page action for tests that use it. The inline comparison test intentionally has its own locator.

```sh
npm run report
```

Expected: an HTML report for the latest run. Read the test names and outcomes. Stop the report server with Ctrl+C before continuing.

## Make a change you can defend

1. Add one fictional customer and the correct expected message to `data/quoteCases.ts`.
2. Run `npm test`. Before the addition there are **3 tests**: one inline test and two organized cases. After adding one case there should be **4**. The duplicate Maya coverage exists to compare the two styles.
3. Change the new expected message to an incorrect value. Run the tests and inspect the failure in `npm run report`. Compare expected and actual text; inspect the retained trace or screenshot.
4. Restore the correct message and rerun.
5. Explain which file you changed, why that responsibility belongs there, and what evidence you reviewed.

A useful interview statement after completing the work: “I used the Accelerate starter. I added a data example, reused the quote page actions, and verified the confirmation assertion in the report.” Say only what you did.

## Troubleshooting

- **Missing test script:** check that your terminal is inside `framework-basics`. The Accelerate repository root is a different folder.
- **Missing browser:** run `npx playwright install chromium` after `npm ci`.
- **Port 4174 busy:** stop the earlier local exercise server. The config deliberately refuses to reuse an unknown running service.
- **Watch one file:** `npm test -- tests/quote.spec.ts --headed`.
- **Step through it:** `npm test -- tests/quote.spec.ts --debug`.
- **Report only shows the last run:** this is expected. Run `npm test` to include both styles.

## Explain the framework

“A framework is our shared structure for writing, running, and maintaining tests. Playwright Test provides the runner, assertions, fixtures, and reporting. We organize scenarios, reusable actions, example data, and configuration around it.”

We do not need a custom fixture, base page class, JSON loader, Allure integration, or CI pipeline for this first exercise. Add those when you can explain the problem they solve.
