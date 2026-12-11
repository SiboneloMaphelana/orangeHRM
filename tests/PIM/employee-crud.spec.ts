
import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { EmployeePage } from '../../pages/employee.page';

test.describe('PIM - Add Employee Tests', () => {

    let loginPage: LoginPage;
    let employeePage: EmployeePage;

    test.beforeEach(async ({ page }) => {

        loginPage = new LoginPage(page);
        employeePage = new EmployeePage(page);

        await loginPage.navigate();
        await loginPage.login('Admin', 'admin123');

    });

    test('PIM-001 - Add employee with valid details', async () => {

        // Arrange
        const firstName = `Winter${Date.now()}`;
        const lastName = 'Wizzt';
        const employeeName = `${firstName} ${lastName}`;

        // Act - Navigate to Add Employee
        await test.step('Navigate to Add Employee', async () => {

            await employeePage.navigateToPIM();
            await employeePage.navigateToAddEmployee();

        });

        // Act - Create employee
        await test.step('Enter employee details and save', async () => {

            await employeePage.addEmployee(
                firstName,
                lastName
            );

        });

        // Assert - Verify successful creation
        await test.step('Verify employee creation', async () => {

            await expect(employeePage.successMessage)
                .toBeVisible();

        });

        // Act - Search for the created employee
        await test.step('Search for the newly created employee', async () => {

            await employeePage.navigateToEmployeeList();

            await employeePage.searchEmployee(employeeName);

        });

        // Assert - Verify employee exists
        await test.step('Verify employee appears in search results', async () => {

            const employeeRow = employeePage.getEmployeeRow(
                employeeName
            );

            await expect(employeeRow).toHaveCount(1);
            await expect(employeeRow).toBeVisible();

        });

    });

});
