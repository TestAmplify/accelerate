import { test, expect } from "@playwright/test";

// Start here: the same Maya scenario without a page object or data file.
test("confirms a quote request for Maya (all steps together)", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Customer name").fill("Maya");
  await page
    .getByRole("button", { name: "Request quote", exact: true })
    .click();
  await expect(page.getByRole("status")).toHaveText(
    "Quote request received for Maya.",
  );
});
