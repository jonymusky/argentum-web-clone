import { test, expect } from '@playwright/test';

test.describe('UI Redesign', () => {
  test.beforeEach(async ({ page }) => {
    // Use dev mode to go straight to game
    await page.goto('http://localhost:5173/?dev=true');

    // Wait for game to be ready
    await page.waitForFunction(() => {
      return (window as any).__TEST__?.ready === true;
    }, { timeout: 30000 });

    // Small delay for UI to render
    await page.waitForTimeout(1000);
  });

  test('should render game UI', async ({ page }) => {
    // Take screenshot of the full game
    await page.screenshot({
      path: 'test-results/ui-redesign-full.png',
      fullPage: false
    });

    // Check that canvas exists
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();

    console.log('UI screenshot saved to test-results/ui-redesign-full.png');
  });

  test('should show sidebar with stats bars', async ({ page }) => {
    // Take screenshot
    await page.screenshot({
      path: 'test-results/ui-sidebar.png',
      fullPage: false
    });

    // The game canvas should be visible
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
  });

  test('should open options panel when clicking Opciones', async ({ page }) => {
    // Wait a bit more for UI to stabilize
    await page.waitForTimeout(500);

    // Take before screenshot
    await page.screenshot({
      path: 'test-results/ui-before-options.png'
    });

    // Click on approximately where "Opciones" button is (right sidebar area)
    // Based on the current UI layout - this will need adjustment after redesign
    await page.mouse.click(900, 500);

    await page.waitForTimeout(500);

    // Take after screenshot
    await page.screenshot({
      path: 'test-results/ui-after-options.png'
    });
  });

  test('should open stats panel when clicking Stats', async ({ page }) => {
    await page.waitForTimeout(500);

    // Take before screenshot
    await page.screenshot({
      path: 'test-results/ui-before-stats.png'
    });

    // Click on approximately where "Stats" button is
    await page.mouse.click(830, 500);

    await page.waitForTimeout(500);

    // Take after screenshot
    await page.screenshot({
      path: 'test-results/ui-after-stats.png'
    });
  });
});
