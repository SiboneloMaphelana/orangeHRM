import { test, Locator, Page } from "@playwright/test";

export class LoginPage {
  readonly page: Page;
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.username = page.getByRole("textbox", { name: "Username" });
    this.password = page.getByRole("textbox", { name: "Password" });
    this.loginButton = page.getByRole("button", { name: "Login" });
    this.errorMessage = page.getByRole("alert");
  }

  async navigate() {
    await this.page.goto("/");
  }

  async login(username: string, password: string) {
    await this.username.fill(username);
    // ! NEVER LOG PASSWORDS IN TESTS, EXPOSES CREDENTIALS IN LOGS
    await this.password.fill(password);
    await this.loginButton.click();
  };

  async logout() {
    await this.page.locator(".oxd-userdropdown-tab").click();
    await this.page.getByRole("menuitem", { name: "Logout" }).click();
    await this.username.waitFor({ state: "visible" });
  }

  async getErrorMessage() {
    return this.errorMessage.textContent();
  };
}
