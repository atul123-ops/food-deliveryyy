import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display login page', async ({ page }) => {
    await page.click('text=Login');
    await expect(page).toHaveURL(/.*login/);
    await expect(page.locator('h1')).toContainText('Welcome Back');
  });

  test('should show validation errors for empty login form', async ({ page }) => {
    await page.goto('/login');
    await page.click('button:has-text("Sign In")');
    
    // Firebase will show validation errors
    await expect(page.locator('text=/email/i')).toBeVisible();
  });

  test('should navigate to register page from login', async ({ page }) => {
    await page.goto('/login');
    await page.click('text=Create account');
    await expect(page).toHaveURL(/.*register/);
  });

  test('should display register page', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('h1')).toContainText('Create Account');
  });

  test('should show validation errors for weak password', async ({ page }) => {
    await page.goto('/register');
    
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', '123'); // Weak password
    await page.click('button:has-text("Sign Up")');
    
    // Firebase will show password strength error
    await expect(page.locator('text=/password/i')).toBeVisible();
  });

  test('should navigate to forgot password page', async ({ page }) => {
    await page.goto('/login');
    await page.click('text=Forgot Password');
    await expect(page).toHaveURL(/.*forgot-password/);
  });

  test('should show success message after password reset request', async ({ page }) => {
    await page.goto('/forgot-password');
    
    await page.fill('input[type="email"]', 'test@example.com');
    await page.click('button:has-text("Send Reset Link")');
    
    // Should show success toast or message
    await expect(page.locator('text=/sent/i')).toBeVisible({ timeout: 5000 });
  });
});
