# Day 50 · Production QA Agent Suite

A customer submits a return. The confirmation heading appears, but the reference they need for support is empty. Run two tests, repair the form, and hand the original failure to the QA agent with evidence another tester can check.

[Download the Day 50 student ZIP](https://raw.githubusercontent.com/TestAmplify/accelerate/main/day-50-production-qa-agent-suite/Day-50-student-handoff.zip) · [Read the walkthrough PDF](week10-day50-qa-agent-suite-project-walkthrough.pdf)

## Run the required exercise on your laptop

1. Extract the ZIP. In VS Code open the inner **Day-50** folder containing `returns`, `transfer`, `qa-agent-lab` and `START-HERE.md`. Use Node.js 24. Initial setup needs internet. The required exercise runs locally without a GitHub account, Slack or a paid API.
2. Open `returns/index.html` in a browser. Enter **DEMO-1042**, choose **Wrong size**, and select **Submit return**. Write down the heading and the reference you can actually see.
3. Open a new terminal in VS Code. From **Day-50**, run each command on its own line.

   ```sh
   cd returns
   npm ci
   npx playwright install chromium
   npm run heading
   npm run reference
   ```

4. Expect **one pass** for the heading and **one failure** for the empty reference. Open `returns/evidence/reference-failed.png` and its matching JSON. Follow page 4 of the PDF to change the empty assignment in `index.html`, save, then rerun `npm run reference`. The same check should now pass. Page 6 shows how to run the local triage workflow on the original failure. If Chromium cannot start on an older Mac, see `returns/README.md` in the ZIP for the installed Chrome option.

## Optional · Run GitHub Actions in your own repository

Your laptop exercise is complete without this step. For CI practice, use a **fresh extraction of the starter ZIP**. The workflow deliberately checks that the original form reproduces the missing reference. Uploading your repaired copy will change that outcome.

1. Create an empty GitHub repository under **your own account**. Clone it and copy the **contents** of the extracted `Day-50` folder into the clone. Include hidden files. The following paths should start at the root of your repository:

   ```text
   .github/workflows/day50-capstone.yml
   qa-agent-lab/package.json
   returns/package.json
   transfer/returns-example.json
   ```

2. From that clone, run `git remote -v` and check that the destination is your repository. Commit the starter files and push to your default branch. For just this exercise you can stage the following files. The bundled ignore rules exclude local installations, credentials and generated evidence.

   ```sh
   git add .gitignore .github/workflows/day50-capstone.yml qa-agent-lab returns transfer START-HERE.md week10-day50-qa-agent-suite-project-walkthrough.pdf
   git commit -m "Add Day 50 QA agent capstone"
   git push -u origin HEAD
   ```

3. In **your repository**, open **Actions → Day 50 capstone → Run workflow**. Select your default branch and confirm. The workflow uses the four scripted specialists, installs the browser, and reviews the seeded failure. It needs no provider secrets.
4. Open the completed run and download **day50-student-evidence** from **Artifacts**. Inspect `reference-failed.png` and `reference-failed.json`. A green workflow means CI successfully reproduced the intended classroom outcomes, including the failing reference assertion.

If the workflow is missing, check that Actions is enabled in your repository and that `.github/workflows/day50-capstone.yml` is on its default branch. The ZIP itself, or an extra enclosing `Day-50/` directory, will not register a workflow.

For your handoff, share the input, the exact command, one observed result and one limitation. The repaired test checks for a nonempty reference. A separate test is needed to establish whether support can look it up later.
