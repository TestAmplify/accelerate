# Day 47 · Review a reproducible defect

A developer needs the shortest reliable way to see the problem. This exercise models Week 1 Meridian AC2 on a **local training form** with an intentional email-retention bug. The required path uses local rules, Playwright and the lab’s review desk. It needs no API key, Slack account or Jira access.

1. From `qa-agent-lab`, use Node 24 and run `npm ci`. If you completed Day 46, its browser dependencies are already installed. Otherwise run `npm ci --prefix practice/day46`, then run `npx playwright install chromium` from `practice/day46` and return to the lab folder.
2. Run `node practice/day47/run.mjs`. The same valid assertion fails in two independent browser contexts. The nonzero exit code preserves that browser failure. The terminal prints the evidence folder. If using installed Chrome, prefix the command with `PW_CHANNEL=chrome`.
3. To reproduce it yourself, open `practice/day47/quote.html` in a browser. Enter **Casey Example**, **casey@example.com**, **35** and **10**. Press Tab from Years licensed. Compare the empty Email field with the value you entered and with AC2. The two traces, before/after screenshots, and draft are in the printed folder.
4. From the lab folder run `npm start`. Open **Agent workspace → Recent runs → Triage to Report**. Inspect the proposed classification, observed steps, expected and actual behavior, proposed severity and what remains unknown. Ask for review.
5. At **Review desk**, expand **Inspect the exact draft before deciding**. Check the artifacts against the draft. Enter a reason and approve or reject. Approval makes a downloadable copy in the local approved collection. Rejection leaves the draft unapproved. Nothing is sent to an issue tracker.
