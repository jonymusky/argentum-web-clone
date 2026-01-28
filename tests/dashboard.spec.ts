import { test, expect } from '@playwright/test';

test.describe('Dashboard en producción', () => {
  test('carga datos y muestra leaderboard', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('https://argentum-web-clone.vercel.app/dashboard.html');

    // Esperar a que carguen los datos (máximo 15 segundos)
    await expect(page.locator('#online-count')).not.toHaveText('-', { timeout: 15000 });

    // Verificar que las estadísticas se cargaron
    const onlineCount = await page.locator('#online-count').textContent();
    const totalCount = await page.locator('#total-count').textContent();
    const totalKills = await page.locator('#total-kills').textContent();
    const topLevel = await page.locator('#top-level').textContent();

    console.log('Stats loaded:', { onlineCount, totalCount, totalKills, topLevel });

    expect(onlineCount).not.toBe('-');
    expect(totalCount).not.toBe('-');
    expect(totalKills).not.toBe('-');
    expect(topLevel).not.toBe('-');

    // Verificar que hay una tabla con datos (al menos 1 jugador)
    const rows = page.locator('table tbody tr');
    const rowCount = await rows.count();
    console.log('Players in leaderboard:', rowCount);
    expect(rowCount).toBeGreaterThan(0);

    // Verificar que no hay mensaje de error visible
    const errorDiv = page.locator('.error');
    await expect(errorDiv).toHaveCount(0);

    // Verificar tabs funcionan
    await page.click('text=Por Kills');
    await expect(page.locator('.tab.active')).toHaveText('Por Kills');

    await page.click('text=Por K/D');
    await expect(page.locator('.tab.active')).toHaveText('Por K/D');

    await page.click('text=Online Ahora');
    await expect(page.locator('.tab.active')).toHaveText('Online Ahora');

    // Volver a Por Nivel para ver datos en el screenshot
    await page.click('text=Por Nivel');
    await expect(page.locator('.tab.active')).toHaveText('Por Nivel');

    // Capturar screenshot para verificación visual
    await page.screenshot({ path: 'test-results/dashboard-production.png', fullPage: true });

    // Verificar que no hubo errores de consola críticos
    const criticalErrors = consoleErrors.filter(e =>
      !e.includes('favicon') &&
      !e.includes('404')
    );
    expect(criticalErrors).toHaveLength(0);
  });
});
