import { test, expect } from '@playwright/test';

test.describe('Checkout Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should add item to cart from menu', async ({ page }) => {
    await page.goto('/menu');
    
    // Wait for menu items to load
    await page.waitForSelector('[data-testid="food-card"]', { timeout: 10000 });
    
    // Click first "Add to Cart" button
    await page.click('button:has-text("Add to Cart")');
    
    // Cart badge should show 1 item
    await expect(page.locator('[data-testid="cart-badge"]')).toContainText('1');
  });

  test('should open cart drawer', async ({ page }) => {
    await page.goto('/menu');
    await page.waitForSelector('[data-testid="food-card"]');
    await page.click('button:has-text("Add to Cart")');
    
    // Click cart icon
    await page.click('[data-testid="cart-icon"]');
    
    // Cart drawer should be visible
    await expect(page.locator('[data-testid="cart-drawer"]')).toBeVisible();
  });

  test('should navigate to checkout from cart', async ({ page }) => {
    await page.goto('/menu');
    await page.waitForSelector('[data-testid="food-card"]');
    await page.click('button:has-text("Add to Cart")');
    await page.click('[data-testid="cart-icon"]');
    
    // Click checkout button in cart drawer
    await page.click('button:has-text("Proceed to Checkout")');
    
    await expect(page).toHaveURL(/.*checkout/);
  });

  test('should show delivery details form', async ({ page }) => {
    // Add item and go to checkout
    await page.goto('/menu');
    await page.waitForSelector('[data-testid="food-card"]');
    await page.click('button:has-text("Add to Cart")');
    await page.goto('/checkout');
    
    // Should show delivery details form
    await expect(page.locator('text=Delivery Details')).toBeVisible();
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="phone"]')).toBeVisible();
  });

  test('should validate delivery details form', async ({ page }) => {
    await page.goto('/menu');
    await page.waitForSelector('[data-testid="food-card"]');
    await page.click('button:has-text("Add to Cart")');
    await page.goto('/checkout');
    
    // Try to proceed without filling form
    await page.click('button:has-text("Continue to Review")');
    
    // Should show validation errors
    await expect(page.locator('text=/required/i')).toBeVisible();
  });

  test('should proceed to review step after valid details', async ({ page }) => {
    await page.goto('/menu');
    await page.waitForSelector('[data-testid="food-card"]');
    await page.click('button:has-text("Add to Cart")');
    await page.goto('/checkout');
    
    // Fill delivery details
    await page.fill('input[name="name"]', 'Test User');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="phone"]', '1234567890');
    await page.fill('input[name="address"]', '123 Test St');
    await page.fill('input[name="pincode"]', '411057');
    
    await page.click('button:has-text("Continue to Review")');
    
    // Should show review step
    await expect(page.locator('text=Review Order')).toBeVisible();
  });

  test('should show order summary in review step', async ({ page }) => {
    await page.goto('/menu');
    await page.waitForSelector('[data-testid="food-card"]');
    await page.click('button:has-text("Add to Cart")');
    await page.goto('/checkout');
    
    // Fill and proceed
    await page.fill('input[name="name"]', 'Test User');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="phone"]', '1234567890');
    await page.fill('input[name="address"]', '123 Test St');
    await page.fill('input[name="pincode"]', '411057');
    await page.click('button:has-text("Continue to Review")');
    
    // Should show order items
    await expect(page.locator('[data-testid="order-item"]')).toBeVisible();
    
    // Should show delivery address
    await expect(page.locator('text=123 Test St')).toBeVisible();
  });

  test('should proceed to payment step', async ({ page }) => {
    await page.goto('/menu');
    await page.waitForSelector('[data-testid="food-card"]');
    await page.click('button:has-text("Add to Cart")');
    await page.goto('/checkout');
    
    // Fill and proceed through steps
    await page.fill('input[name="name"]', 'Test User');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="phone"]', '1234567890');
    await page.fill('input[name="address"]', '123 Test St');
    await page.fill('input[name="pincode"]', '411057');
    await page.click('button:has-text("Continue to Review")');
    await page.click('button:has-text("Proceed to Payment")');
    
    // Should show payment step
    await expect(page.locator('text=Secure Payment')).toBeVisible();
  });

  test('should show PayPal buttons or UPI QR', async ({ page }) => {
    await page.goto('/menu');
    await page.waitForSelector('[data-testid="food-card"]');
    await page.click('button:has-text("Add to Cart")');
    await page.goto('/checkout');
    
    // Fill and proceed to payment
    await page.fill('input[name="name"]', 'Test User');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="phone"]', '1234567890');
    await page.fill('input[name="address"]', '123 Test St');
    await page.fill('input[name="pincode"]', '411057');
    await page.click('button:has-text("Continue to Review")');
    await page.click('button:has-text("Proceed to Payment")');
    
    // Should show either PayPal or UPI
    const hasPayPal = await page.locator('[data-testid="paypal-buttons"]').isVisible().catch(() => false);
    const hasUPI = await page.locator('text=/UPI/i').isVisible().catch(() => false);
    
    expect(hasPayPal || hasUPI).toBeTruthy();
  });
});
