import { expect, test } from '@playwright/test';

test('se puede empezar, pausar, guardar y continuar una partida', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // La letra se pide a Google Fonts; el juego no depende de ella.
  await page.route(/fonts\.googleapis\.com/, (route) => route.abort());

  await page.goto('/');
  await page.getByLabel('Nombre del personaje').fill('Vera');
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#hpn')).toHaveText('100 / 100');

  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.getByRole('dialog', { name: 'Menú de pausa' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: 'Seguir con Vera' })).toBeEnabled();
  expect(errors).toEqual([]);
});

test('Q fija a un enemigo y R ya no reinicia', async ({ page }) => {
  await page.route(/fonts\.googleapis\.com/, (route) => route.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(page.locator('#hud')).toBeVisible();

  await page.keyboard.press('r');
  await expect(page.locator('#iris')).toBeHidden();
  // Al empezar no hay nadie cerca: el aviso demuestra que la tecla intenta fijar.
  await page.keyboard.press('q');
  await expect(page.locator('#hint')).toHaveText('No hay ningún enemigo a la vista.');
});

const PHONES = {
  vertical: { width: 390, height: 760 },
  horizontal: { width: 740, height: 340 },
};

const overlap = (a, b) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

for (const [name, viewport] of Object.entries(PHONES)) {
  test.describe(`móvil en ${name}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    test('los avisos no tapan los controles', async ({ page }) => {
      await page.route(/fonts\.googleapis\.com/, (route) => route.abort());
      await page.goto('/');
      await page.getByRole('button', { name: 'Jugar', exact: true }).tap();
      await expect(page.locator('#hint')).toBeVisible();

      const hint = await page.locator('#hint').boundingBox();
      for (const control of ['#pad', '#jump', '#rol', '#lok', '#fl', '#vit', '.hud nav']) {
        const box = await page.locator(control).boundingBox();
        expect(overlap(hint, box), `el aviso tapa ${control}`).toBe(false);
      }
    });
  });
}
