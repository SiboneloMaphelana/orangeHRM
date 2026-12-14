import type { Locator, Page } from "@playwright/test";

export class ErrorsHelper {

  static getFieldErrorMessages(page: Page): Locator {
    return page.locator(".oxd-input-field-error-message");
  }

  static async getErrorMessage(page: Page): Promise<string | null> {
    const errorMessageLocator = page.getByRole("alert");
    return errorMessageLocator.textContent();
  }
}
