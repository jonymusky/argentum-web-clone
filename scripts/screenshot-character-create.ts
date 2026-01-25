import { chromium } from 'playwright';

async function takeScreenshot() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });

  // Navigate to the app
  await page.goto('http://localhost:5173');

  // Wait for boot scene to complete
  await page.waitForTimeout(3000);

  // Click on "Jugar como invitado" to skip auth
  const guestLink = page.locator('text=¿Sin cuenta? Jugar como invitado');
  if (await guestLink.isVisible({ timeout: 5000 }).catch(() => false)) {
    await guestLink.click();
    await page.waitForTimeout(1000);
  }

  // Look for "Crear nuevo personaje" button and click it
  await page.waitForTimeout(2000);
  const createBtn = page.locator('text=Crear nuevo personaje');
  if (await createBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
    await createBtn.click();
    await page.waitForTimeout(500);
  }

  // Take screenshot
  await page.screenshot({ path: 'docs/screenshots/character-creation.png' });

  console.log('Screenshot saved to docs/screenshots/character-creation.png');

  // Keep browser open for inspection
  await page.waitForTimeout(30000);

  await browser.close();
}

takeScreenshot().catch(console.error);
