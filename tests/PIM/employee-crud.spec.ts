import { test, expect, type APIRequestContext } from "@playwright/test";
import { LoginPage } from "../../pages/login.page";
import { EmployeePage } from "../../pages/employee.page";

interface RandomUserApiResponse {
  results?: Array<{
    name?: {
      first?: string;
      last?: string;
    };
  }>;
}

async function getRandomEmployeeData(request: APIRequestContext) {
  const response = await request.get(
    "https://randomuser.me/api/?inc=name&nat=us&results=2",
    { timeout: 10_000 },
  );
  expect(
    response.ok(),
    "Random User API request should succeed",
  ).toBeTruthy();

  const data = (await response.json()) as RandomUserApiResponse;
  const firstPerson = data.results?.[0]?.name;
  const middlePerson = data.results?.[1]?.name;
  if (
    typeof firstPerson?.first !== "string" ||
    typeof firstPerson.last !== "string" ||
    typeof middlePerson?.first !== "string"
  ) {
    throw new Error(
      "Random User API response did not contain the required names.",
    );
  }

  return {
    firstName: firstPerson.first,
    middleName: middlePerson.first,
    lastName: firstPerson.last,
  };
}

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

    // Act - Navigate to Add Employee
    await test.step("Navigate to Add Employee", async () => {
      await employeePage.navigateToPIM();
      await employeePage.navigateToAddEmployee();
    });

    // Act - Create employee
    await test.step("Enter employee details and save", async () => {
      await employeePage.addEmployee(firstName, lastName);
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

      await expect(employeeRow).toHaveCount(1);
      await expect(employeeRow).toBeVisible();
    });
  });

  test("PIM-002 - Add employee with middle name", async ({ request }) => {
    const { firstName, middleName, lastName } =
      await getRandomEmployeeData(request);

    await employeePage.navigateToPIM();
    await employeePage.navigateToAddEmployee();
    await employeePage.addEmployee(firstName, lastName, middleName);

    await expect(employeePage.successMessage).toBeVisible();
    

     // Act - Search for the created employee
    await test.step("Search for the newly created employee", async () => {
      await employeePage.navigateToEmployeeList();

      await employeePage.searchEmployee(middleName);
    });

    // Assert - Verify employee exists
    await test.step("Verify employee appears in search results", async () => {
      const employeeRow = employeePage.getEmployeeRow(middleName);

      await expect(employeeRow).toHaveCount(1);
      await expect(employeeRow).toBeVisible();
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

    const employeeId = `EMP${Math.floor(Math.random() * 10) + 1}`;
    await employeePage.addEmployee(firstName, lastName, undefined, employeeId);

    await expect(employeePage.successMessage).toBeVisible();
    await expect(employeePage.employeeIdInput).toHaveValue(employeeId);

    await employeePage.navigateToEmployeeList();
    await employeePage.searchEmployee(employeeName);
    await expect(employeePage.getEmployeeRow(employeeName)).toContainText(
      employeeId,
    );
  });

  test("PIM-004 - Verify generated employee ID", async ({ request }) => {
    const { firstName, lastName } = await getRandomEmployeeData(request);
    const employeeName = `${firstName} ${lastName}`;

    await employeePage.navigateToPIM();
    await employeePage.navigateToAddEmployee();
    const employeeId = await employeePage.employeeIdInput.inputValue();
    expect(employeeId).not.toBe("");

    await employeePage.addEmployee(firstName, lastName);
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
      id: "PIM-005",
      title: "Add employee without first name",
      firstName: "",
      lastName: "Validation",
      requiredInput: "firstName",
    },
    {
      id: "PIM-006",
      title: "Add employee without last name",
      firstName: "Validation",
      lastName: "",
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
      );

      await expect(
        employeePage.getRequiredNameError(missingNameCase.requiredInput),
      ).toBeVisible();
      await expect(employeePage.fieldErrorMessages).toHaveCount(1);
    });
  };

  
});
