import { Page, Locator } from "@playwright/test";

export class EmployeePage {
  readonly page: Page;  
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstNameInput = page.getByRole("textbox", { name: "First Name" });
    this.middleNameInput = page.getByRole("textbox", { name: "Middle Name" });
    this.lastNameInput = page.getByRole("textbox", { name: "Last Name" });
    this.employeeIdInput = page
      .locator(".oxd-input-group")
      .filter({ hasText: "Employee Id" })
      .getByRole("textbox");
    this.saveButton = page.getByRole("button", { name: "Save" });
  };

  async navigate() {
    await this.page.goto("/web/index.php/pim/addEmployee");
  }

  // Add employee method to fill in the employee details and save
  async addEmployee(firstName: string, lastName: string, middleName?: string, employeeId?: string) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.employeeIdInput.fill(employeeId || '');
    await this.saveButton.click();
  }
}
