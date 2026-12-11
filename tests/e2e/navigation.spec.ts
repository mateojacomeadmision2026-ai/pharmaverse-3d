import { test, expect } from '@playwright/test';
import { skipDisclaimer, collectErrors } from './helpers';

const ROUTES = [
  '/', '/universidad', '/farmacia', '/atlas', '/laboratorio-molecular', '/farmacocinetica', '/farmacodinamia',
  '/farmacotecnia', '/quimica', '/calculos', '/farmacia-clinica', '/hospital', '/casos', '/interacciones',
  '/farmacovigilancia', '/toxicologia', '/farmacognosia', '/industria', '/biblioteca', '/examenes', '/perfil', '/configuracion',
];

test('el aviso inicial se muestra y se puede aceptar', async ({ page }) => {
  await page.goto('./');
  const dialog = page.getByRole('dialog', { name: 'Antes de empezar' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: /Entendido/ }).click();
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(page.getByRole('dialog', { name: 'Antes de empezar' })).toBeHidden();
});

test.describe('las 22 secciones cargan con contenido y sin desbordamiento horizontal', () => {
  for (const route of ROUTES) {
    test(`ruta ${route}`, async ({ page }) => {
      await skipDisclaimer(page);
      const errors = collectErrors(page);
      await page.goto(`./#${route}`);
      const h1 = page.locator('main h1').first();
      await expect(h1).toBeVisible();
      expect((await h1.textContent())?.trim().length).toBeGreaterThan(3);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, 'desbordamiento horizontal en px').toBeLessThanOrEqual(1);
      expect(errors.filter((e) => !/WebGL|THREE/i.test(e))).toEqual([]);
    });
  }
});

test('ruta inexistente muestra página 404 útil', async ({ page }) => {
  await skipDisclaimer(page);
  await page.goto('./#/no-existe');
  await expect(page.getByRole('link', { name: /inicio/i }).first()).toBeVisible();
});
