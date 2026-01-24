import { test, expect } from '@playwright/test';

test('debug - capturar errores de consola', async ({ page }) => {
  // Capturar todos los logs de consola
  const consoleLogs: string[] = [];
  page.on('console', msg => {
    consoleLogs.push(`${msg.type()}: ${msg.text()}`);
  });

  // Capturar errores de página
  const pageErrors: string[] = [];
  page.on('pageerror', err => {
    pageErrors.push(err.message);
  });

  await page.goto('http://localhost:5175');
  await page.waitForTimeout(5000);

  console.log('=== Console Logs ===');
  consoleLogs.forEach(log => console.log(log));

  console.log('\n=== Page Errors ===');
  pageErrors.forEach(err => console.log(err));

  await page.screenshot({ path: 'tests/screenshots/debug-state.png', fullPage: true });

  // Verificar si __TEST__ existe
  const hasTestSeam = await page.evaluate(() => !!window.__TEST__);
  console.log('\n__TEST__ exists:', hasTestSeam);

  if (hasTestSeam) {
    const testState = await page.evaluate(() => window.__TEST__?.state());
    console.log('Test state:', JSON.stringify(testState, null, 2));
  }
});
