import { type Locator, type Page } from "@playwright/test";

export class EmployeePage {
  readonly page: Page;
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly saveButton: Locator;
  readonly fieldErrorMessages: Locator;
  readonly employeeNameSearch: Locator;
  readonly searchButton: Locator;
  readonly employeeRows: Locator;
  readonly successMessage: Locator;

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
    this.fieldErrorMessages = page.locator(".oxd-input-field-error-message");

    this.employeeNameSearch = page.getByPlaceholder("Type for hints...").first();
    this.searchButton = page.getByRole("button", { name: "Search" });
    this.employeeRows = page.getByRole("row");
    this.successMessage = page.getByText("Successfully Saved");
  }

  async navigateToPIM(): Promise<void> {
    await this.page.getByRole("link", { name: "PIM" }).click();
  }

  async navigateToAddEmployee(): Promise<void> {
    await this.page.getByRole("link", { name: "Add Employee" }).click();
  }

  async navigateToEmployeeList(): Promise<void> {
    await this.page.getByRole("link", { name: "Employee List" }).click();
  }

  async addEmployee(
    firstName: string,
    lastName: string,
    employeeId: string,
    middleName?: string,
  ): Promise<void> {
    await this.fillEmployeeForm(firstName, lastName, employeeId, middleName);
    await this.saveButton.click();
  }

  async fillEmployeeForm(
    firstName: string,
    lastName: string,
    employeeId: string,
    middleName?: string,
  ): Promise<void> {
    await this.firstNameInput.fill(firstName);
    if (middleName !== undefined) {
      await this.middleNameInput.fill(middleName);
    }
    await this.lastNameInput.fill(lastName);
    await this.employeeIdInput.fill(employeeId);
  }

  async searchEmployee(employeeName: string): Promise<void> {
    await this.employeeNameSearch.fill(employeeName);
    await this.page
      .locator(".oxd-autocomplete-option")
      .filter({ hasText: employeeName })
      .click();
    await this.searchButton.click();
  }

  getEmployeeRowById(employeeId: string): Locator {
    return this.employeeRows.filter({
      has: this.page.getByRole("cell", { name: employeeId, exact: true }),
    });
  }

  getRequiredNameError(field: "firstName" | "lastName"): Locator {
    const input = field === "firstName" ? this.firstNameInput : this.lastNameInput;
    return this.page
      .locator(".oxd-input-group")
      .filter({ has: input })
      .getByText("Required");
  }
}
