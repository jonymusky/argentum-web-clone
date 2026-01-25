import { test, expect } from '@playwright/test';

// Generar email único para cada ejecución
const testEmail = `test_${Date.now()}@test.com`;
const testPassword = 'test123456';

test.describe('Flujo de personaje', () => {
  test('registrar usuario y crear personaje', async ({ page }) => {
    const logs: string[] = [];
    const wsEvents: string[] = [];

    page.on('console', msg => {
      const text = `[${msg.type()}] ${msg.text()}`;
      logs.push(text);
      console.log(text);
    });

    page.on('websocket', ws => {
      wsEvents.push(`WS_OPEN: ${ws.url()}`);
      ws.on('framesent', frame => wsEvents.push(`SENT: ${frame.payload?.toString().substring(0, 300)}`));
      ws.on('framereceived', frame => wsEvents.push(`RECV: ${frame.payload?.toString().substring(0, 300)}`));
      ws.on('close', () => wsEvents.push('WS_CLOSED'));
    });

    await page.goto('http://localhost:5173');
    await page.waitForTimeout(2000);

    // Los tabs están en el canvas de Phaser, necesitamos click por coordenadas
    // El tab REGISTRAR está aproximadamente a la derecha del centro
    const canvas = await page.$('canvas');
    if (canvas) {
      const box = await canvas.boundingBox();
      if (box) {
        // Click en el tab REGISTRAR (aproximadamente 590, 200 en el canvas)
        await page.mouse.click(box.x + box.width / 2 + 80, box.y + 200);
        await page.waitForTimeout(1000);
      }
    }

    await page.screenshot({ path: 'tests/screenshots/flow-0-after-register-tab.png', fullPage: true });

    // Llenar formulario de registro
    const emailInput = await page.$('input[type="email"]');
    const passwordInputs = await page.$$('input[type="password"]');

    console.log(`Inputs encontrados: email=${!!emailInput}, passwords=${passwordInputs.length}`);

    if (emailInput && passwordInputs.length >= 1) {
      await emailInput.fill(testEmail);
      await passwordInputs[0].fill(testPassword);

      // El campo de confirmar solo aparece en modo registro
      if (passwordInputs.length >= 2) {
        await passwordInputs[1].fill(testPassword);
      }

      await page.screenshot({ path: 'tests/screenshots/flow-1-register-form.png', fullPage: true });

      // Enviar
      const submitBtn = await page.$('button');
      if (submitBtn) await submitBtn.click();

      await page.waitForTimeout(5000);
      await page.screenshot({ path: 'tests/screenshots/flow-2-after-register.png', fullPage: true });
    }

    // Verificar si llegamos a selección de personaje
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'tests/screenshots/flow-2-char-select.png', fullPage: true });

    // Verificar estado de conexión
    const socketStatus = await page.evaluate(() => {
      const sm = (window as unknown as { socketManager?: { isConnected: () => boolean } }).socketManager;
      return sm?.isConnected?.() ?? false;
    });
    console.log(`Socket conectado después de login: ${socketStatus}`);

    // Imprimir eventos WebSocket
    console.log('\n=== WEBSOCKET EVENTS ===');
    wsEvents.forEach(e => console.log(e));
  });

  test('flujo completo: crear personaje y jugar', async ({ page }) => {
    const logs: string[] = [];
    const wsEvents: string[] = [];

    page.on('console', msg => {
      const text = `[${msg.type()}] ${msg.text()}`;
      logs.push(text);
      if (!text.includes('vite') && !text.includes('WebGL')) console.log(text);
    });

    page.on('websocket', ws => {
      wsEvents.push(`WS_OPEN: ${ws.url()}`);
      ws.on('framesent', frame => wsEvents.push(`SENT: ${frame.payload?.toString().substring(0, 200)}`));
      ws.on('framereceived', frame => wsEvents.push(`RECV: ${frame.payload?.toString().substring(0, 200)}`));
      ws.on('close', () => wsEvents.push('WS_CLOSED'));
    });

    await page.goto('http://localhost:5173');
    await page.waitForTimeout(2000);

    // Registrar usuario
    const canvas = await page.$('canvas');
    if (canvas) {
      const box = await canvas.boundingBox();
      if (box) {
        // Click en REGISTRAR
        await page.mouse.click(box.x + box.width / 2 + 80, box.y + 200);
        await page.waitForTimeout(500);
      }
    }

    const email2 = `test_${Date.now()}@test.com`;
    const emailInput = await page.$('input[type="email"]');
    const passwordInputs = await page.$$('input[type="password"]');

    if (emailInput && passwordInputs.length >= 2) {
      await emailInput.fill(email2);
      await passwordInputs[0].fill('test123456');
      await passwordInputs[1].fill('test123456');

      const submitBtn = await page.$('button');
      if (submitBtn) await submitBtn.click();
      await page.waitForTimeout(5000);
    }

    await page.screenshot({ path: 'tests/screenshots/full-1-after-register.png', fullPage: true });

    // Ahora deberíamos estar en selección de personaje
    // Crear nuevo personaje haciendo click en el área del botón "+"
    if (canvas) {
      const box = await canvas.boundingBox();
      if (box) {
        // Click en "Crear nuevo personaje" (aproximadamente centrado, primer slot)
        await page.mouse.click(box.x + box.width / 2, box.y + 200);
        await page.waitForTimeout(1000);
        await page.screenshot({ path: 'tests/screenshots/full-2-create-modal.png', fullPage: true });
      }
    }

    // Llenar nombre del personaje
    await page.waitForTimeout(500);
    const nameInput = await page.$('input[type="text"]');
    if (nameInput) {
      await nameInput.fill(`Hero${Date.now() % 1000}`);
      console.log('Nombre de personaje ingresado');
    }

    // Tirar dados - buscar botón en el canvas
    if (canvas) {
      const box = await canvas.boundingBox();
      if (box) {
        // El botón "TIRAR DADOS" está aproximadamente en el panel derecho
        await page.mouse.click(box.x + box.width / 2 + 200, box.y + box.height / 2 - 80);
        await page.waitForTimeout(1500);
        console.log('Dados tirados');
        await page.screenshot({ path: 'tests/screenshots/full-3-dice-rolled.png', fullPage: true });
      }
    }

    // Click en CREAR - botón inferior izquierdo del modal
    if (canvas) {
      const box = await canvas.boundingBox();
      if (box) {
        await page.mouse.click(box.x + box.width / 2 - 90, box.y + box.height / 2 + 200);
        await page.waitForTimeout(3000);
        console.log('Personaje creado (esperando respuesta)');
        await page.screenshot({ path: 'tests/screenshots/full-4-after-create.png', fullPage: true });
      }
    }

    // Verificar estado de conexión
    const socketStatus = await page.evaluate(() => {
      const sm = (window as unknown as { socketManager?: { isConnected: () => boolean } }).socketManager;
      return sm?.isConnected?.() ?? false;
    });
    console.log(`\nSocket conectado antes de JUGAR: ${socketStatus}`);

    // Click en JUGAR
    if (canvas) {
      const box = await canvas.boundingBox();
      if (box) {
        console.log('Haciendo click en JUGAR...');
        await page.mouse.click(box.x + box.width / 2, box.y + box.height - 100);
        await page.waitForTimeout(5000);
        await page.screenshot({ path: 'tests/screenshots/full-5-after-play.png', fullPage: true });
      }
    }

    // Verificar si llegamos al juego
    const inGame = await page.evaluate(() => !!(window as unknown as { __TEST__?: unknown }).__TEST__);
    console.log(`\n=== RESULTADO ===`);
    console.log(`En el juego: ${inGame}`);

    // Verificar si hay mensaje de error visible
    const pageContent = await page.content();
    const hasError = pageContent.includes('Error') || logs.some(l => l.includes('Error'));
    console.log(`Hay errores: ${hasError}`);

    // Imprimir eventos WebSocket relevantes
    console.log('\n=== WEBSOCKET EVENTS (últimos 20) ===');
    wsEvents.slice(-20).forEach(e => console.log(e));
  });

  test('diagnosticar error de conexión al jugar', async ({ page }) => {
    // Capturar todos los eventos de red y consola
    const logs: string[] = [];
    const networkEvents: string[] = [];

    page.on('console', msg => {
      const text = `[${msg.type()}] ${msg.text()}`;
      logs.push(text);
      console.log(text);
    });

    page.on('pageerror', err => {
      logs.push(`[PAGE_ERROR] ${err.message}`);
      console.error(`[PAGE_ERROR] ${err.message}`);
    });

    // Capturar WebSocket frames
    page.on('websocket', ws => {
      console.log(`[WS] WebSocket conectado: ${ws.url()}`);
      networkEvents.push(`WS_OPEN: ${ws.url()}`);

      ws.on('framesent', frame => {
        networkEvents.push(`WS_SENT: ${frame.payload?.toString().substring(0, 200)}`);
      });

      ws.on('framereceived', frame => {
        networkEvents.push(`WS_RECV: ${frame.payload?.toString().substring(0, 200)}`);
      });

      ws.on('close', () => {
        networkEvents.push('WS_CLOSED');
        console.log('[WS] WebSocket cerrado');
      });

      ws.on('socketerror', error => {
        networkEvents.push(`WS_ERROR: ${error}`);
        console.error('[WS] WebSocket error:', error);
      });
    });

    // Ir a la página
    await page.goto('http://localhost:5173');
    await page.waitForTimeout(2000);

    // Screenshot inicial
    await page.screenshot({ path: 'tests/screenshots/char-flow-1-initial.png', fullPage: true });
    console.log('\n=== PASO 1: Página cargada ===');

    // Verificar si hay input de email (modo auth) o input de nombre (modo guest)
    const emailInput = await page.$('input[type="email"]');
    const textInput = await page.$('input[type="text"]');

    if (emailInput) {
      console.log('Modo AUTH detectado - usando credenciales de prueba');

      // Llenar email
      await emailInput.fill('test@test.com');

      // Buscar input de password
      const passwordInput = await page.$('input[type="password"]');
      if (passwordInput) {
        await passwordInput.fill('test123');
      }

      await page.screenshot({ path: 'tests/screenshots/char-flow-2-auth-filled.png', fullPage: true });

      // Hacer click en botón de submit
      const submitBtn = await page.$('button');
      if (submitBtn) {
        await submitBtn.click();
      } else {
        await page.keyboard.press('Enter');
      }

      await page.waitForTimeout(3000);
      await page.screenshot({ path: 'tests/screenshots/char-flow-3-after-login.png', fullPage: true });

    } else if (textInput) {
      console.log('Modo GUEST detectado - entrando directamente');
      await textInput.fill('TestPlayer');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(3000);
      await page.screenshot({ path: 'tests/screenshots/char-flow-2-guest.png', fullPage: true });
    }

    // Esperar para ver si llegamos a selección de personaje o al juego
    await page.waitForTimeout(2000);

    // Verificar estado
    const hasCharacterSelect = await page.locator('text=SELECCIONAR PERSONAJE').isVisible().catch(() => false);
    const hasJugarButton = await page.locator('text=JUGAR').isVisible().catch(() => false);

    console.log(`\n=== ESTADO ACTUAL ===`);
    console.log(`Pantalla de selección de personaje: ${hasCharacterSelect}`);
    console.log(`Botón JUGAR visible: ${hasJugarButton}`);

    await page.screenshot({ path: 'tests/screenshots/char-flow-4-current-state.png', fullPage: true });

    if (hasJugarButton) {
      console.log('\n=== PASO: Intentando hacer click en JUGAR ===');

      // Buscar el botón JUGAR en el canvas de Phaser
      // Como Phaser renderiza en canvas, necesitamos hacer click por coordenadas
      // El botón JUGAR suele estar centrado horizontalmente y cerca del fondo
      const canvas = await page.$('canvas');
      if (canvas) {
        const box = await canvas.boundingBox();
        if (box) {
          // Click en el área del botón JUGAR (típicamente centrado, cerca del fondo)
          const jugarX = box.x + box.width / 2;
          const jugarY = box.y + box.height - 100; // 100px desde abajo

          console.log(`Haciendo click en JUGAR en (${jugarX}, ${jugarY})`);
          await page.mouse.click(jugarX, jugarY);

          await page.waitForTimeout(3000);
          await page.screenshot({ path: 'tests/screenshots/char-flow-5-after-jugar.png', fullPage: true });
        }
      }
    }

    // Verificar si llegamos al juego
    const hasTestSeam = await page.evaluate(() => !!(window as unknown as { __TEST__?: unknown }).__TEST__);
    console.log(`\n=== RESULTADO ===`);
    console.log(`__TEST__ disponible (en juego): ${hasTestSeam}`);

    // Verificar errores de conexión
    const hasConnectionError = logs.some(l => l.includes('Error') || l.includes('error'));
    console.log(`Hay errores en logs: ${hasConnectionError}`);

    // Imprimir eventos de WebSocket
    console.log('\n=== EVENTOS WEBSOCKET ===');
    networkEvents.forEach(e => console.log(e));

    // Verificar estado del socket
    const socketStatus = await page.evaluate(() => {
      const sm = (window as unknown as { socketManager?: { isConnected: () => boolean; getPlayerId: () => string | null } }).socketManager;
      return {
        exists: !!sm,
        connected: sm?.isConnected?.() ?? false,
        playerId: sm?.getPlayerId?.() ?? null
      };
    });
    console.log('\n=== ESTADO DEL SOCKET ===');
    console.log(JSON.stringify(socketStatus, null, 2));

    await page.screenshot({ path: 'tests/screenshots/char-flow-final.png', fullPage: true });

    // Guardar logs en archivo
    console.log('\n=== TODOS LOS LOGS ===');
    logs.forEach(l => console.log(l));
  });
});
