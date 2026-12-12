import { Page } from "@playwright/test";

export class ErrosHelper {
  static async getErrorMessage(page: Page): Promise<string | null> {
    const errorMessageLocator = page.getByRole("alert");
    return errorMessageLocator.textContent();
  }; 
};