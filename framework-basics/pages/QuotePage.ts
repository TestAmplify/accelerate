import type { Page } from "@playwright/test";

export class QuotePage {
  constructor(private page: Page) {}

  async open() {
    await this.page.goto("/");
  }

  async requestQuote(customerName: string) {
    await this.page.getByLabel("Customer name").fill(customerName);
    await this.page
      .getByRole("button", { name: "Request quote", exact: true })
      .click();
  }
}
