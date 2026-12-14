import { expect, test } from "@playwright/test";
import { EmployeePage } from "../../pages/employee.page";
import { LoginPage } from "../../pages/login.page";
import { createEmployeeData } from "../../helpers/employee.helpers";

test.describe("PIM - Employee CRUD", () => {
  let employeePage: EmployeePage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    employeePage = new EmployeePage(page);

    await loginPage.navigate();
    await loginPage.login("Admin", "admin123");
    await employeePage.navigateToPIM();
  });

  test("PIM-001 - Add employee with valid details", async () => {
    const employee = createEmployeeData();
    const employeeName = `${employee.firstName} ${employee.lastName}`;

    await employeePage.navigateToAddEmployee();
    await employeePage.addEmployee(
      employee.firstName,
      employee.lastName,
      employee.employeeId,
    );
    await expect(employeePage.successMessage).toBeVisible();

    await employeePage.navigateToEmployeeList();
    await employeePage.searchEmployee(employeeName);

    const row = employeePage.getEmployeeRowById(employee.employeeId);
    await expect(row).toBeVisible();
    await expect(row).toContainText(employee.firstName);
    await expect(row).toContainText(employee.lastName);
  });

  test("PIM-002 - Add employee with middle name", async () => {
    const employee = createEmployeeData();
    const employeeName = `${employee.firstName} ${employee.middleName} ${employee.lastName}`;

    await employeePage.navigateToAddEmployee();
    await employeePage.addEmployee(
      employee.firstName,
      employee.lastName,
      employee.employeeId,
      employee.middleName,
    );
    await expect(employeePage.successMessage).toBeVisible();

    await employeePage.navigateToEmployeeList();
    await employeePage.searchEmployee(employeeName);

    const row = employeePage.getEmployeeRowById(employee.employeeId);
    await expect(row).toBeVisible();
    await expect(row).toContainText(employee.firstName);
    await expect(row).toContainText(employee.middleName);
    await expect(row).toContainText(employee.lastName);
  });

  test("PIM-003 - Add employee with manually supplied employee ID", async () => {
    const employee = createEmployeeData();
    const employeeName = `${employee.firstName} ${employee.lastName}`;

    await employeePage.navigateToAddEmployee();
    await expect(employeePage.employeeIdInput).toBeEditable();
    await employeePage.addEmployee(
      employee.firstName,
      employee.lastName,
      employee.employeeId,
    );
    await expect(employeePage.successMessage).toBeVisible();

    await employeePage.navigateToEmployeeList();
    await employeePage.searchEmployee(employeeName);

    const row = employeePage.getEmployeeRowById(employee.employeeId);
    await expect(row).toBeVisible();
    await expect(row).toContainText(employee.employeeId);
    await expect(row).toContainText(employee.firstName);
  });

  const requiredNameCases = [
    {
      id: "PIM-004",
      title: "Reject employee without a first name",
      firstName: "",
      lastName: "ValidLastName",
      requiredField: "firstName",
    },
    {
      id: "PIM-005",
      title: "Reject employee without a last name",
      firstName: "ValidFirstName",
      lastName: "",
      requiredField: "lastName",
    },
  ] as const;

  for (const scenario of requiredNameCases) {
    test(`${scenario.id} - ${scenario.title}`, async () => {
      const employee = createEmployeeData();

      await employeePage.navigateToAddEmployee();
      await employeePage.fillEmployeeForm(
        scenario.firstName,
        scenario.lastName,
        employee.employeeId,
      );
      await employeePage.saveButton.click();

      await expect(
        employeePage.getRequiredNameError(scenario.requiredField),
      ).toBeVisible();
      await expect(employeePage.fieldErrorMessages).toHaveCount(1);
    });
  }
});
