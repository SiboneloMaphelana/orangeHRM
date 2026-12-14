import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/login.page";
import { EmployeePage } from "../../pages/employee.page";
import { ErrorsHelper } from "../../helpers/errors.helpers";
import {
  generateRandomEmployeeNumber,
  getRandomEmployeeData,
} from "../../helpers/employee.helpers";

test.describe("PIM - Add Employee Tests", () => {
  let loginPage: LoginPage;
  let employeePage: EmployeePage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    employeePage = new EmployeePage(page);
    await loginPage.navigate();
    await loginPage.login("Admin", "admin123");
  });

  test("PIM-001 - Add employee with valid details", async ({ request }) => {
    const { firstName, lastName } = await getRandomEmployeeData(request);
    const employeeName = `${firstName} ${lastName}`;
    const employeeId = generateRandomEmployeeNumber();

    // Act - Navigate to Add Employee
    await test.step("Navigate to Add Employee", async () => {
      await employeePage.navigateToPIM();
      await employeePage.navigateToAddEmployee();
    });

    // Act - Create employee
    await test.step("Enter employee details and save", async () => {
      await employeePage.addEmployee(firstName, lastName, employeeId, undefined);
    });

    // Assert - Verify successful creation
    await test.step("Verify employee creation", async () => {
      await expect(employeePage.successMessage).toBeVisible();
    });

    // Act - Search for the created employee
    await test.step("Search for the newly created employee", async () => {
      await employeePage.navigateToEmployeeList();

      await employeePage.searchEmployee(employeeName);
    });

    // Assert - Verify employee exists
    await test.step("Verify employee appears in search results", async () => {
      const employeeRow = employeePage.getEmployeeRow(employeeName);
      await expect(employeeRow).toBeVisible();
    });
  });

  test("PIM-002 - Add employee with middle name", async ({ request }) => {
    const { firstName, lastName } = await getRandomEmployeeData(request);
    const middleName = "Zwane";
    const employeeName = `${firstName} ${middleName} ${lastName}`;
    const employeeId = generateRandomEmployeeNumber();

    await employeePage.navigateToPIM();
    await employeePage.navigateToAddEmployee();
    await employeePage.addEmployee(firstName, lastName, employeeId, middleName);

    await expect(employeePage.successMessage).toBeVisible();

    // Act - Search for the created employee
    await test.step("Search for the newly created employee", async () => {
      await employeePage.navigateToEmployeeList();

      await employeePage.searchEmployee(employeeName);
    });

    // Assert - Verify employee exists
    await test.step("Verify employee appears in search results", async () => {
      const employeeRow = employeePage.getEmployeeRow(employeeName);

      await expect(employeeRow).toBeVisible();
      await expect(employeeRow).toContainText(middleName);
    });
  });

  test("PIM-003 - Add employee with manually supplied employee ID", async ({
    request,
  }) => {
    const { firstName, lastName } = await getRandomEmployeeData(request);
    const employeeName = `${firstName} ${lastName}`;

    await employeePage.navigateToPIM();
    await employeePage.navigateToAddEmployee();
    test.skip(
      !(await employeePage.employeeIdInput.isEditable()),
      "Employee ID field is not editable",
    );

    const employeeId = generateRandomEmployeeNumber();
    await employeePage.addEmployee(firstName, lastName, employeeId, undefined);

    await expect(employeePage.successMessage).toBeVisible();
    await expect(employeePage.employeeIdInput).toHaveValue(employeeId);
    await employeePage.navigateToEmployeeList();
    await employeePage.searchEmployee(employeeName);
    await expect(employeePage.getEmployeeRow(employeeName)).toContainText(
      employeeId,
    );
  });

  const missingRequiredNameCases = [
    {
      id: "PIM-004",
      title: "Add employee without first name",
      firstName: "",
      lastName: "Gana",
      employeeId: generateRandomEmployeeNumber(),
      requiredInput: "firstName",
    },
    {
      id: "PIM-005",
      title: "Add employee without last name",
      firstName: "Paul",
      lastName: "",
      employeeId: generateRandomEmployeeNumber(),
      requiredInput: "lastName",
    },
  ] as const;

  // * PARAMETERIZED TESTS allow to run the same test logic with different sets of data, reducing repeatability
  // ! Equivalent partitioning because both tests have the same expected outcome (error message) and the only difference is the input data (first name or last name)
  for (const missingNameCase of missingRequiredNameCases) {
    test(`${missingNameCase.id} - ${missingNameCase.title}`, async () => {
      await employeePage.navigateToPIM();
      await employeePage.navigateToAddEmployee();
      await employeePage.addEmployee(
        missingNameCase.firstName,
        missingNameCase.lastName,
        missingNameCase.employeeId,
      );

      await expect(
        employeePage.getRequiredNameError(missingNameCase.requiredInput),
      ).toBeVisible();
      await expect(employeePage.fieldErrorMessages).toHaveCount(1);
    });
  }
});
