import { test, expect } from "@playwright/test";
import { QuotePage } from "../pages/QuotePage";
import { quoteCases } from "../data/quoteCases";

for (const { customerName, expectedMessage } of quoteCases) {
  test(`confirms a quote request for ${customerName}`, async ({ page }) => {
    const quotePage = new QuotePage(page);
    await quotePage.open();
    await quotePage.requestQuote(customerName);
    await expect(page.getByRole("status")).toHaveText(expectedMessage);
  });
}
