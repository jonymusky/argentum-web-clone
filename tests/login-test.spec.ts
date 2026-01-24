import { test, expect } from '@playwright/test';

test('probar flujo de login', async ({ page }) => {
  // Capturar logs
  page.on('console', msg => console.log(`[${msg.type()}] ${msg.text()}`));
  page.on('pageerror', err => console.log(`[ERROR] ${err.message}`));

  await page.goto('http://localhost:5175');
  await page.waitForTimeout(2000);

  // Screenshot inicial
  await page.screenshot({ path: 'tests/screenshots/login-1-initial.png', fullPage: true });
  console.log('Screenshot 1: Estado inicial');

  // El login scene de Phaser usa input HTML nativo
  // Buscar el input y llenarlo
  const input = await page.$('input');
  if (input) {
    console.log('Input encontrado, escribiendo nombre...');
    await input.fill('TestPlayer');
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'tests/screenshots/login-2-filled.png', fullPage: true });

    // Click en el botón ENTRAR (que probablemente está en el canvas)
    // Primero intentamos con Enter
    await page.keyboard.press('Enter');
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'tests/screenshots/login-3-after-enter.png', fullPage: true });
  } else {
    console.log('No se encontró input HTML, intentando con canvas...');
    // El input puede estar en el canvas de Phaser
    // Hacer click en el centro de la pantalla donde debería estar el input
    await page.mouse.click(640, 350);
    await page.waitForTimeout(500);
    await page.keyboard.type('TestPlayer');
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'tests/screenshots/login-2-canvas-input.png', fullPage: true });

    // Click en el botón ENTRAR (más abajo)
    await page.mouse.click(640, 420);
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'tests/screenshots/login-3-after-click.png', fullPage: true });
  }

  // Verificar si llegamos al juego
  const hasTestSeam = await page.evaluate(() => !!window.__TEST__);
  console.log('__TEST__ exists after login:', hasTestSeam);

  if (hasTestSeam) {
    const state = await page.evaluate(() => window.__TEST__?.state());
    console.log('Game state:', JSON.stringify(state, null, 2));
    await page.screenshot({ path: 'tests/screenshots/login-4-game.png', fullPage: true });
  }
});
