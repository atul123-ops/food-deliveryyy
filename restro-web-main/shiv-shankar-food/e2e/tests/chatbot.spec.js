import { test, expect } from '@playwright/test';

test.describe('Chatbot', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should open chatbot when clicking chat button', async ({ page }) => {
    // Look for chat button (usually a floating button)
    await page.click('[data-testid="chat-button"]');
    
    // Chatbot should be visible
    await expect(page.locator('[data-testid="chatbot"]')).toBeVisible();
  });

  test('should display welcome message', async ({ page }) => {
    await page.click('[data-testid="chat-button"]');
    
    // Should show welcome message
    await expect(page.locator('text=/welcome/i')).toBeVisible();
  });

  test('should send a message', async ({ page }) => {
    await page.click('[data-testid="chat-button"]');
    
    // Type and send message
    await page.fill('[data-testid="chat-input"]', 'Hello');
    await page.click('[data-testid="chat-send"]');
    
    // User message should appear
    await expect(page.locator('text=Hello')).toBeVisible();
  });

  test('should receive bot response', async ({ page }) => {
    await page.click('[data-testid="chat-button"]');
    
    await page.fill('[data-testid="chat-input"]', 'What are your hours?');
    await page.click('[data-testid="chat-send"]');
    
    // Bot should respond (wait up to 10 seconds)
    await expect(page.locator('[data-testid="bot-message"]')).toBeVisible({ timeout: 10000 });
  });

  test('should show typing indicator while waiting for response', async ({ page }) => {
    await page.click('[data-testid="chat-button"]');
    
    await page.fill('[data-testid="chat-input"]', 'Tell me about your menu');
    await page.click('[data-testid="chat-send"]');
    
    // Typing indicator should appear briefly
    const typingIndicator = page.locator('[data-testid="typing-indicator"]');
    await expect(typingIndicator).toBeVisible({ timeout: 2000 });
  });

  test('should close chatbot', async ({ page }) => {
    await page.click('[data-testid="chat-button"]');
    await expect(page.locator('[data-testid="chatbot"]')).toBeVisible();
    
    // Click close button
    await page.click('[data-testid="chat-close"]');
    
    // Chatbot should be hidden
    await expect(page.locator('[data-testid="chatbot"]')).not.toBeVisible();
  });

  test('should maintain chat history', async ({ page }) => {
    await page.click('[data-testid="chat-button"]');
    
    // Send first message
    await page.fill('[data-testid="chat-input"]', 'First message');
    await page.click('[data-testid="chat-send"]');
    await page.waitForTimeout(1000);
    
    // Send second message
    await page.fill('[data-testid="chat-input"]', 'Second message');
    await page.click('[data-testid="chat-send"]');
    
    // Both messages should be visible
    await expect(page.locator('text=First message')).toBeVisible();
    await expect(page.locator('text=Second message')).toBeVisible();
  });

  test('should handle empty message submission', async ({ page }) => {
    await page.click('[data-testid="chat-button"]');
    
    // Try to send empty message
    await page.click('[data-testid="chat-send"]');
    
    // Should not send (button might be disabled or no message appears)
    const messages = await page.locator('[data-testid="user-message"]').count();
    expect(messages).toBe(0);
  });
});
