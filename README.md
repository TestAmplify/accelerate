# Accelerate · Student Code

Simple examples to copy, run, and change while you follow the lessons.

**New here? [Start here: copy code into VS Code](START-HERE.md).**

[Browse apps, downloads, and practice resources by day](portal-resources/)

## Choose your lesson

Click your day. Read its instructions, then open the file you need.

| Day | Lesson | What you will find |
| --- | --- | --- |
| [Day 16](day-16-setup/) | Foundations & Setup | Tool checks, Playwright setup, first browser tests |
| [Day 17](day-17-terminal/) | The Terminal | Commands, a simple test runner, a fix-it exercise |
| [Day 18](day-18-git-and-github/) | Git & GitHub | Step-by-step commands for your own practice repository |
| [Day 19](day-19-html-and-css/) | HTML & CSS | A profile page: `index.html` and `style.css` |
| [Day 20](day-20-variables/) | Variables & Data Types | Three small JavaScript files |
| [Day 21](day-21-operators-and-conditionals/) | Operators & Conditionals | Five small JavaScript files |
| [Day 22](day-22-loops-and-functions/) | Loops & Functions | Six examples: repeat actions, reuse logic, and return results |
| [Day 23](day-23-arrays-and-objects/) | Arrays & Objects | Six examples: lists, named properties, and nested test data |
| [Day 24](day-24-dom-manipulation/) | DOM Manipulation | A browser page: select elements, change text, and add or hide content |
| [Day 25](day-25-event-handling/) | Event Handling | A browser page: clicks, mouse enter/leave, reset, and simulated actions |
| [Day 26](day-26-es6-features/) | JavaScript ES6+ Features | Six examples: arrow functions, template literals, destructuring, spread, defaults, and object shorthand |
| [Day 27](day-27-introducing-playwright/) | Introducing Playwright | Setup, two first tests, browser commands, report, and a debugging exercise |
| [Day 28](day-28-locators-and-selectors/) | Locators and Selectors | Real Meridian examples: role, text, placeholder, CSS, XPath, and a locator debugging exercise |
| [Day 29](day-29-landing-login/) | Landing Page and Login Tests with Meridian | Two tests: landing-page checks, student login, and the real My account destination |
| [Day 30](day-30-navigation-assertions/) | Navigation and Assertions | One Meridian journey: title, URL, heading, history, rating controls, and a count-failure trace exercise |
| [Day 31](day-31-forms/) | Working with Forms | Driver, state selection, vehicle steps, checkbox, saved quote, and a missing-email trace exercise |
| [Day 32](day-32-waits-timeouts/) | Waits and Timeouts | Readiness, auto-waiting, assertion limits, and a missing-Continue trace exercise |
| [Day 33](day-33-screenshots-videos/) | Screenshots and Videos | Save and attach a screenshot; compare failure screenshot, video and trace; repair and rerun |
| [Day 34](day-34-page-object-model/) | Page Object Model | Four-object design, one working LoginPage and two future journey outlines |
| [Day 35](day-35-pom-framework/) | Page Object Model Framework | Four page objects, independent policy and quote tests, fixtures, and failure evidence |
| [Day 36](day-36-data-driven-testing-and-files/) | Data-Driven Testing and Files with GitHub Copilot | Meridian driver data, Heroku file upload, Meridian PDF download, and an optional Copilot review |
| [Day 37](day-37-alerts-healing-and-parallel-testing/) | Alerts, Iframes, Popups, Locator Repair and Parallel Testing | Heroku browser events, Meridian locator repair, Chrome/Edge/Firefox and worker comparisons |
| [Day 38](day-38-api-tests-and-ai-maintenance/) | Structuring API Tests and AI Test Maintenance | One public Meridian GET test, response inspection and an optional Copilot repair review |
| [Day 39](day-39-ci-cd-and-flaky-test-triage/) | CI/CD and Flaky Test Triage | Two Meridian smoke tests, one GitHub Actions workflow and a controlled timing repair |
| [Day 40](day-40-framework-and-capstone/README.md) | Framework Architecture, Allure and Pillar 2 Capstone | Four page objects, three independent Meridian tests, Allure reports and GitHub Actions |
| [Day 41](day-41-what-an-agent-actually-is/) | What an Agent Actually Is | Run the script, mock chatbot and agent examples and see why the agent stops on a 503 |
| [Day 42](day-42-your-first-qa-agent/) | Your First QA Agent | Paste the Week 1 Meridian criteria, review structured JSON and question the blank-field assumption |
| [Day 43](day-43-giving-agents-tools/) | Giving Agents Tools | Follow real local file, HTTP and SQLite tools and inspect the evidence trace |
| [Day 44](day-44-human-in-the-loop/) | Human in the Loop | Local rejection, fresh approval, reasons and the saved JSON; Slack optional |
| [Day 45](day-45-evaluating-your-qa-agent/) | Evaluate Your QA Agent Draft | Review four Meridian cases against two reference checks; calculate precision and recall locally |
| [Day 46](day-46-failure-triage/) | Failure Triage Agent | Choose the Meridian example, analyze the failure and read the evidence. For a timeout, identify what the tester still needs to check. |
| [Day 47](day-47-defect-report/) | Defect Report Agent | Draft the Meridian report. Find the missing action, attach the verified step and compare the new reproduction steps. |
| [Day 48](day-48-coverage-analysis/) | Coverage Analysis Agent | Analyze the passing baseline. Choose the higher-risk email gap, add its assertion and compare the expected address with the empty field. |
| [Day 49](day-49-running-agents-in-ci/) | Running Agents in CI | Read an overnight Meridian failure, inspect the triage evidence, and practice a provider outage |
| [Day 50](day-50-production-qa-agent-suite/) | Capstone 3 · Production QA Agent Suite | Download the student package and walkthrough PDF. Investigate a missing return reference locally, then optionally run the suite in your own GitHub repository. |

**Framework walkthrough supplement:** Open [Framework Basics](framework-basics/) for the VS Code quote-request exercise shown in the walkthrough. It runs on your computer and includes the inline test, the organized version, and the Playwright HTML report instructions. Follow along in the [live Playwright Framework Guide](https://playwright-framework-guide.vercel.app/).

**Starting Week 9?** Read [Week 9 start here](week-9-start-here/). All required exercises run locally without a paid API or Slack.

**First quick example:** [Day 20 · 01-test-data.js](day-20-variables/01-test-data.js).

## How these files work

- Days 20–23 and Day 26 run one JavaScript file at a time with Node.js. Each file includes its own variables.
- Day 19 opens in your browser. Keep its HTML and CSS files together.
- Days 24 and 25 also open in your browser. Keep each day's HTML, CSS, and JavaScript together; open its HTML file, not its JavaScript file.
- Days 16 and 27–40 use Playwright and have their own setup instructions.
- Day 41 runs with Node.js and the three included JSON files.
- Days 42–45 use the shared [QA Agent Lab](qa-agent-lab/). Open that app folder in VS Code and follow its setup guide; scripted mode works without an API key.
- Days 17 and 18 include commands to enter in the terminal, one line at a time.

You can read and copy from this public repository without a GitHub account.
You do not need to clone, fork, or push anything to use an example.
Save your changes in your own practice folder.

Some recordings show earlier course numbers or filenames, such as
`day5-variables.js`, `day6-operators.js`, `day7-loops-functions.js`, and
`day8-arrays-objects.js`. Here, the folders follow the current course schedule.
The combined Node.js demonstrations are split into small, independent files.
The browser lessons use the current names `day24-dom-manipulation.js` and
`day25-events.js`. Use the filenames and instructions written in this repository.

[Help with copying, saving, and running](START-HERE.md#something-did-not-work)
