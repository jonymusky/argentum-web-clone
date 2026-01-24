import { test, expect } from '@playwright/test';

test('inventory tooltip - debug', async ({ page }) => {
  // Capturar logs de consola
  const consoleLogs: string[] = [];
  page.on('console', msg => {
    consoleLogs.push(`${msg.type()}: ${msg.text()}`);
  });

  // Capturar errores
  const pageErrors: string[] = [];
  page.on('pageerror', err => {
    pageErrors.push(err.message);
  });

  await page.goto('http://localhost:5173');

  // Esperar a que cargue el juego (más tiempo después de eliminar archivos JS)
  await page.waitForTimeout(5000);

  // Verificar si hay pantalla de login (input de nombre)
  const nameInput = page.locator('input');
  if (await nameInput.count() > 0) {
    // Usar nombre único con timestamp
    const uniqueName = `Test${Date.now().toString().slice(-6)}`;
    console.log('Hay pantalla de login, ingresando nombre:', uniqueName);
    await nameInput.fill(uniqueName);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2000);
  }

  // Obtener info del canvas
  const canvasInfo = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      width: canvas.width,
      height: canvas.height,
      clientWidth: canvas.clientWidth,
      clientHeight: canvas.clientHeight,
      left: rect.left,
      top: rect.top,
      rectWidth: rect.width,
      rectHeight: rect.height
    };
  });

  console.log('Canvas info:', canvasInfo);

  // Screenshot con info del canvas
  await page.screenshot({ path: 'tests/screenshots/inventory-2-game.png', fullPage: true });

  if (!canvasInfo) {
    console.log('No canvas found!');
    return;
  }

  // El canvas tiene 1024x768 de resolución interna
  // Pero puede estar escalado en la pantalla
  // Necesitamos convertir coordenadas del juego a coordenadas de pantalla

  const scaleX = canvasInfo.rectWidth / canvasInfo.width;
  const scaleY = canvasInfo.rectHeight / canvasInfo.height;

  console.log('Scale:', scaleX, scaleY);

  // Coordenadas del juego para el primer slot del inventario
  // El sidebar empieza en WIDTH - SIDEBAR_WIDTH = 1024 - 220 = 804
  // El inventario tiene x: sidebarX + 15 = 819
  // y: después de tabs ≈ 180
  // Slot size: 36, padding: 2
  // Centro del primer slot: x = 819 + 36/2 = 837, y = 180 + 36/2 = 198

  const gameX = 840;  // Centro del primer slot
  const gameY = 200;  // Centro del primer slot

  // Convertir a coordenadas de pantalla
  const screenX = canvasInfo.left + (gameX * scaleX);
  const screenY = canvasInfo.top + (gameY * scaleY);

  console.log(`Game coords: (${gameX}, ${gameY})`);
  console.log(`Screen coords: (${screenX}, ${screenY})`);

  // Coordenadas del inventario:
  // sidebarX = 1024 - 220 = 804
  // invX = 804 + 15 = 819
  // currentY después de: nombre(25) + nivel(25) + exp(25) + minimapa(100) + tabs(30) = 205
  // Slot size: 36, padding: 2
  // Primer slot centro: x = 819 + 18 = 837, y = 205 + 18 = 223

  // Probar múltiples posiciones Y para encontrar el inventario
  const testPositions = [
    { x: 837, y: 215, desc: 'slot 0 (y=215)' },
    { x: 837, y: 223, desc: 'slot 0 (y=223)' },
    { x: 837, y: 230, desc: 'slot 0 (y=230)' },
    { x: 837, y: 240, desc: 'slot 0 (y=240)' },
    { x: 837, y: 250, desc: 'slot 0 (y=250)' },
    { x: 837, y: 260, desc: 'slot 0 (y=260)' },
    { x: 875, y: 240, desc: 'slot 1 (y=240)' },
    { x: 913, y: 240, desc: 'slot 2 (y=240)' },
  ];

  // Probar hover sobre el primer slot y tomar screenshot
  const firstSlotX = canvasInfo.left + (837 * scaleX);
  const firstSlotY = canvasInfo.top + (240 * scaleY);

  console.log(`Moving to first slot at screen (${firstSlotX.toFixed(0)}, ${firstSlotY.toFixed(0)})`);
  await page.mouse.move(firstSlotX, firstSlotY);
  await page.waitForTimeout(1000);  // Esperar más para que el tooltip se muestre

  // Screenshot con hover sobre el primer slot
  await page.screenshot({ path: 'tests/screenshots/inventory-3-hover.png', fullPage: true });

  // Verificar logs del hover
  console.log('\n=== Logs after hover ===');
  consoleLogs.filter(log => log.includes('tooltip') || log.includes('Tooltip')).forEach(log => console.log(log));

  // Imprimir logs de consola para ver si showItemTooltip fue llamado
  console.log('\n=== Console Logs (filtered) ===');
  consoleLogs.filter(log => log.includes('tooltip') || log.includes('Tooltip') || log.includes('showItem')).forEach(log => console.log(log));

  // Todos los logs
  console.log('\n=== All Console Logs ===');
  consoleLogs.forEach(log => console.log(log));

  // Probar hacer click en diferentes posiciones
  // Primero, click en el área del juego para verificar input
  console.log('\nClicking on game area at (400, 400)...');
  const gameClickX = canvasInfo.left + (400 * scaleX);
  const gameClickY = canvasInfo.top + (400 * scaleY);
  await page.mouse.click(gameClickX, gameClickY);
  await page.waitForTimeout(500);

  console.log('\n=== Console Logs After Game Click ===');
  consoleLogs.slice(-10).forEach(log => console.log(log));

  // Ahora click en el inventario
  console.log('\nClicking on inventory slot at (837, 240)...');
  const invClickX = canvasInfo.left + (837 * scaleX);
  const invClickY = canvasInfo.top + (240 * scaleY);
  await page.mouse.click(invClickX, invClickY);
  await page.waitForTimeout(500);

  // Screenshot después de click
  await page.screenshot({ path: 'tests/screenshots/inventory-4-after-click.png', fullPage: true });

  console.log('\n=== Console Logs After Inventory Click ===');
  consoleLogs.slice(-15).forEach(log => console.log(log));

  // Probar con coordenadas directas del viewport (sin escala)
  console.log('\nTrying direct screen coordinates...');
  // El inventario visualmente está aproximadamente a 870px desde la izquierda y 200px desde arriba
  await page.mouse.move(870, 220);
  await page.waitForTimeout(300);
  await page.mouse.click(870, 220);
  await page.waitForTimeout(500);

  console.log('\n=== Final Console Logs ===');
  consoleLogs.slice(-20).forEach(log => console.log(log));
});
