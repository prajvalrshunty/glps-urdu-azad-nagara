import { expect, test } from '@playwright/test';

test.describe('GLPS (Urdu) Azad Nagara E2E', () => {
  test('defaults to English LTR, switches languages, and verifies report card & privacy', async ({
    page,
  }) => {
    await page.goto('/');

    // Default English LTR (no Urdu text in main hero/dashboard)
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('body')).toContainText('29140208808');
    const mainText = await page.locator('main').innerText();
    expect(mainText).not.toMatch(/[\u0600-\u06FF]/);

    // Internal survey notes must NOT appear publicly
    const homeText = await page.locator('body').innerText();
    expect(homeText).not.toContain('Ameer Irshad');
    expect(homeText).not.toContain('CC Camera');

    // Switch to Urdu RTL
    await page.getByTestId('lang-btn-ur').click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ur');

    // Switch to Kannada
    await page.getByTestId('lang-btn-kn').click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('html')).toHaveAttribute('lang', 'kn');

    // Switch back to English and view Report Card
    await page.getByTestId('lang-btn-en').click();
    await page.goto('/report-card');
    await expect(page.locator('body')).toContainText('25.3:1');
    await expect(page.locator('body')).toContainText('72.7%');
    await expect(page.locator('body')).toContainText('18/20 (90%)');
    await expect(page.locator('body')).toContainText('12/14');
  });

  test('submits an admission enquiry from public Admissions page', async ({ page }) => {
    await page.goto('/admissions');
    await page.getByTestId('lang-btn-en').click();

    await page.fill('#parentName', 'Farhan Ahmed');
    await page.fill('#phone', '9845012345');
    await page.fill('#childName', 'Zaid Ahmed');
    await page.selectOption('#classSought', 'Class 3');
    await page.fill('#enquiryMessage', 'Seeking transfer admission for Class 3.');
    await page.click('button[type="submit"]');

    await expect(page.getByRole('status')).toContainText(/recorded/i);
  });

  test('admin login -> forced password change -> create & publish notice -> appears publicly', async ({
    page,
  }) => {
    await page.goto('/admin/login');
    await page.fill('#admin-email', 'hm.e2e@glpsazadnagara.edu.in');
    await page.fill('#admin-password', 'E2eInitialPassword!2026');
    await page.click('button[type="submit"]');

    // Forced password change on first login
    await expect(page).toHaveURL(/\/admin\/change-password/);
    await page.fill('#cur-pw', 'E2eInitialPassword!2026');
    await page.fill('#new-pw', 'NewAdminPass!2026');
    await page.fill('#conf-pw', 'NewAdminPass!2026');
    await page.click('button[type="submit"]');

    // Arrives at Admin Dashboard with Internal Notes & Data Checks visible
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.locator('body')).toContainText('CC Camera');
    await expect(page.locator('body')).toContainText('CLASSROOM_COUNT_MISMATCH');

    // Create & publish a notice
    await page.goto('/admin/notices');
    await page.selectOption('select >> nth=1', 'PUBLISHED');
    await page.fill('input[required]', 'E2E Published School Circular');
    await page.fill('textarea[required]', 'Parents are invited to the annual school review.');
    await page.click('button[type="submit"]');
    await expect(page.locator('body')).toContainText('Notice created.');

    // Verify it appears publicly
    await page.goto('/notices');
    await page.getByTestId('lang-btn-en').click();
    await expect(page.locator('body')).toContainText('E2E Published School Circular');
  });
});
