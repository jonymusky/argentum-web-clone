import { test, expect } from '@playwright/test';

test.describe('Argentum Online - Sprites', () => {
  test.beforeEach(async ({ page }) => {
    page.on('console', msg => {
      if (msg.type() === 'error') console.log(`[ERROR] ${msg.text()}`);
    });

    await page.goto('http://localhost:5175');
    await page.waitForTimeout(2000);

    // Login
    const input = await page.$('input');
    if (input) {
      await input.fill('TestPlayer');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2000);
    }

    // Esperar a que el juego cargue
    await page.waitForFunction(() => window.__TEST__?.ready === true, { timeout: 15000 });
    await page.waitForTimeout(500);
  });

  test('capturar estado inicial del juego', async ({ page }) => {
    await page.screenshot({ path: 'tests/screenshots/game-initial.png', fullPage: true });

    const state = await page.evaluate(() => window.__TEST__?.state());
    console.log('Estado inicial:', JSON.stringify(state, null, 2));

    expect(state).toBeDefined();
    expect(state?.scene).toBe('GameScene');
    expect(state?.enemies).toBeGreaterThan(0);
  });

  test('verificar sprites al moverse en cada dirección', async ({ page }) => {
    // Estado inicial (mirando sur)
    await page.screenshot({ path: 'tests/screenshots/move-0-initial.png', fullPage: true });

    // Mover DERECHA (east)
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(400);
    await page.keyboard.up('KeyD');
    await page.waitForTimeout(100);

    let state = await page.evaluate(() => window.__TEST__?.state());
    console.log('Después de D (east):', state?.player?.direction);
    expect(state?.player?.direction).toBe('east');
    await page.screenshot({ path: 'tests/screenshots/move-1-east.png', fullPage: true });

    // Mover IZQUIERDA (west)
    await page.keyboard.down('KeyA');
    await page.waitForTimeout(400);
    await page.keyboard.up('KeyA');
    await page.waitForTimeout(100);

    state = await page.evaluate(() => window.__TEST__?.state());
    console.log('Después de A (west):', state?.player?.direction);
    expect(state?.player?.direction).toBe('west');
    await page.screenshot({ path: 'tests/screenshots/move-2-west.png', fullPage: true });

    // Mover ARRIBA (north)
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(400);
    await page.keyboard.up('KeyW');
    await page.waitForTimeout(100);

    state = await page.evaluate(() => window.__TEST__?.state());
    console.log('Después de W (north):', state?.player?.direction);
    expect(state?.player?.direction).toBe('north');
    await page.screenshot({ path: 'tests/screenshots/move-3-north.png', fullPage: true });

    // Mover ABAJO (south)
    await page.keyboard.down('KeyS');
    await page.waitForTimeout(400);
    await page.keyboard.up('KeyS');
    await page.waitForTimeout(100);

    state = await page.evaluate(() => window.__TEST__?.state());
    console.log('Después de S (south):', state?.player?.direction);
    expect(state?.player?.direction).toBe('south');
    await page.screenshot({ path: 'tests/screenshots/move-4-south.png', fullPage: true });
  });

  test('verificar combate y daño a enemigos', async ({ page }) => {
    // Mover hacia los enemigos (derecha)
    for (let i = 0; i < 8; i++) {
      await page.keyboard.down('KeyD');
      await page.waitForTimeout(200);
      await page.keyboard.up('KeyD');
    }
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'tests/screenshots/combat-1-approach.png', fullPage: true });

    // Atacar con espacio
    await page.keyboard.press('Space');
    await page.waitForTimeout(300);
    await page.screenshot({ path: 'tests/screenshots/combat-2-attack.png', fullPage: true });

    // Lanzar hechizo con E
    await page.keyboard.press('KeyE');
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'tests/screenshots/combat-3-spell.png', fullPage: true });

    const state = await page.evaluate(() => window.__TEST__?.state());
    console.log('Estado después de combate:', JSON.stringify(state, null, 2));
  });

  test('verificar UI y minimapa', async ({ page }) => {
    // Mover al jugador para ver cómo se actualiza el minimapa
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1000);
    await page.keyboard.up('KeyD');

    await page.keyboard.down('KeyW');
    await page.waitForTimeout(1000);
    await page.keyboard.up('KeyW');

    await page.screenshot({ path: 'tests/screenshots/ui-full.png', fullPage: true });

    const state = await page.evaluate(() => window.__TEST__?.state());
    console.log('Posición del jugador:', { x: state?.player?.x, y: state?.player?.y });
  });
});
