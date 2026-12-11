import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/login.page";


test.describe('OrangeHRM - Login Tests', () => {

    let loginPage: LoginPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.navigate();
    });

    test('LOGIN-001 - Login with valid credentials', async ({ page }) => {

        await test.step('Enter valid credentials', async () => {
            await loginPage.login('Admin', 'admin123');
        });

        await test.step('Verify successful authentication', async () => {

            await expect(page).toHaveURL(
                /\/web\/index\.php\/dashboard\/index$/
            );

            await expect(
                page.getByRole('heading', { name: 'Dashboard' })
            ).toBeVisible();

        });
    });

    const invalidCredentialCases = [
        {
            id: 'LOGIN-002',
            title: 'Login with invalid username',
            username: 'InvalidUser',
            password: 'admin123'
        },
        {
            id: 'LOGIN-003',
            title: 'Login with invalid password',
            username: 'Admin',
            password: 'wrongPassword'
        }
    ];
    // * PARAMETERIZED TESTS allow to run the same test logic with different sets of data, reducing repeatability
    // ! Equivalent partioning because both tests have the same expected outcome (error message) and the only difference is the input data (username or password)
    for (const invalidCredentials of invalidCredentialCases) {
        test(`${invalidCredentials.id} - ${invalidCredentials.title}`, async () => {

            await test.step('Enter invalid credentials', async () => {
                await loginPage.login(
                    invalidCredentials.username,
                    invalidCredentials.password
                );
            });

            await test.step('Verify authentication error', async () => {

                await expect(loginPage.errorMessage).toBeVisible();

                await expect(loginPage.errorMessage)
                    .toContainText('Invalid credentials');

            });
        });
    }

    test('LOGIN-004 - Login with empty credentials', async () => {

        await test.step('Submit login form without credentials', async () => {
            await loginPage.login('', '');
        });

        await test.step('Verify required field validation', async () => {

            await expect(
                loginPage.page.getByText('Required').first()
            ).toBeVisible();

            await expect(
                loginPage.page.getByText('Required')
            ).toHaveCount(2);

        });
    });

});


