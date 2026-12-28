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
