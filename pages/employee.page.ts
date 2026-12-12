
import { Page, Locator } from '@playwright/test';

export class EmployeePage {
    readonly page: Page;

    // Employee form locators
    readonly firstNameInput: Locator;
    readonly middleNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly employeeIdInput: Locator;
    readonly saveButton: Locator;
    readonly fieldErrorMessages: Locator;

    // Employee list locators
    readonly employeeNameSearch: Locator;
    readonly searchButton: Locator;
    readonly employeeRows: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Employee form
        this.firstNameInput = page.getByRole('textbox', {
            name: 'First Name'
        });

        this.middleNameInput = page.getByRole('textbox', {
            name: 'Middle Name'
        });

        this.lastNameInput = page.getByRole('textbox', {
            name: 'Last Name'
        });

        this.employeeIdInput = page
            .locator('.oxd-input-group')
            .filter({ hasText: 'Employee Id' })
            .getByRole('textbox');

        this.saveButton = page.getByRole('button', {
            name: 'Save'
        });

        this.fieldErrorMessages = page.locator(
            '.oxd-input-field-error-message'
        );

        // Employee list
        this.employeeNameSearch = page.getByPlaceholder(
            'Type for hints...'
        ).first();

        this.searchButton = page.getByRole('button', {
            name: 'Search'
        });

        this.employeeRows = page.getByRole('row');

        // Success notification
        this.successMessage = page.getByText(
            'Successfully Saved'
        );
    }

    // Navigate to PIM
    async navigateToPIM(): Promise<void> {
        await this.page.getByRole('link', {
            name: 'PIM'
        }).click();
    }

    // Navigate to Add Employee
    async navigateToAddEmployee(): Promise<void> {
        await this.page.getByRole('link', {
            name: 'Add Employee'
        }).click();
    }

    // Add employee
    async addEmployee(
        firstName: string,
        lastName: string,
        middleName?: string,
        employeeId?: string
    ): Promise<void> {

        await this.firstNameInput.fill(firstName);

        if (middleName !== undefined) {
            await this.middleNameInput.fill(middleName);
        }

        await this.lastNameInput.fill(lastName);

        if (employeeId !== undefined) {
            await this.employeeIdInput.fill(employeeId);
        }

        await this.saveButton.click();
    }

    // Navigate to Employee List
    async navigateToEmployeeList(): Promise<void> {
        await this.page.getByRole('link', {
            name: 'Employee List'
        }).click();
    }

    // Search for employee
    async searchEmployee(employeeName: string): Promise<void> {
        await this.employeeNameSearch.fill(employeeName);
        await this.searchButton.click();
    }

    // Return matching employee row
    getEmployeeRow(employeeName: string): Locator {
        return this.employeeRows.filter({
            hasText: employeeName
        });
    }

    getRequiredNameError(field: 'firstName' | 'lastName'): Locator {
        const input = field === 'firstName' ? this.firstNameInput : this.lastNameInput;

        return this.page
            .locator('.oxd-input-group')
            .filter({ has: input })
            .getByText('Required');
    }
}
