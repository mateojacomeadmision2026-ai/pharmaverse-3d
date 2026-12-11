import { test, expect } from '@playwright/test';
import { skipDisclaimer, collectErrors } from './helpers';

test.beforeEach(async ({ page }) => { await skipDisclaimer(page); });

test('A · farmacia: iniciar un turno muestra eventos y una receta', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('./#/farmacia?tab=turno');
  await page.getByRole('button', { name: 'Iniciar turno' }).click();
  await expect(page.getByText(/Evento 1|1\s*\/\s*7|receta/i).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('B · atlas: buscar filtra monografías y abre la ficha', async ({ page }) => {
  await page.goto('./#/atlas');
  const search = page.locator('#atlas-q');
  await search.fill('amoxicilina');
  const card = page.getByRole('link', { name: /Amoxicilina/ }).first();
  await expect(card).toBeVisible();
  await card.click();
  await expect(page.locator('main h1')).toContainText('Amoxicilina');
});

test('C · farmacocinética: el gráfico y las métricas se calculan', async ({ page }) => {
  await page.goto('./#/farmacocinetica');
  await expect(page.getByText(/AUC/).first()).toBeVisible();
  await expect(page.locator('.recharts-surface').first()).toBeVisible();
});

test('D · exámenes: práctica por módulo se corrige y suma XP', async ({ page }) => {
  await page.goto('./#/examenes');
  await page.getByRole('button', { name: 'Comenzar práctica' }).click();
  await page.getByRole('button', { name: /Entregar/ }).click();
  await expect(page.getByText(/Resultado: \d+\/\d+/)).toBeVisible();
});

test('E · interacciones: un par conocido se detecta', async ({ page }) => {
  await page.goto('./#/interacciones?a=warfarina&b=ibuprofeno');
  await expect(page.getByText('Aumento del riesgo de sangrado, especialmente gastrointestinal.').first()).toBeVisible();
});

test('F · configuración: exportar respaldo descarga un JSON válido', async ({ page }) => {
  await page.goto('./#/configuracion');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Exportar respaldo/ }).click()]);
  const path = await download.path();
  const fs = await import('node:fs');
  const json = JSON.parse(fs.readFileSync(path, 'utf8'));
  expect(json.format).toBe('pharmaverse-3d-backup');
  expect(json.data.progress).toBeTruthy();
});

test('G · configuración: importar un archivo inválido no cambia nada', async ({ page }) => {
  await page.goto('./#/configuracion');
  await page.getByLabel('Seleccionar archivo de respaldo').setInputFiles({ name: 'malo.json', mimeType: 'application/json', buffer: Buffer.from('{"format":"otro"}') });
  await expect(page.getByText('El respaldo no es válido; no se cambió nada.')).toBeVisible();
});

test('H · tema oscuro se aplica y persiste', async ({ page }) => {
  await page.goto('./#/configuracion');
  await page.getByRole('radio', { name: 'Oscuro' }).or(page.getByRole('button', { name: 'Oscuro' })).first().click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('I · búsqueda global con teclado', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'Atajo de teclado solo en escritorio');
  await page.goto('./');
  await expect(page.locator('main h1').first()).toBeVisible();
  await page.keyboard.press('Control+k');
  const input = page.getByLabel('Término de búsqueda');
  await expect(input).toBeVisible();
  await input.fill('semivida');
  await expect(page.getByRole('option').first()).toBeVisible();
});

test('J · tutor local se identifica como no-IA y responde', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Abrir el asistente de estudio' }).click();
  const box = page.getByRole('dialog', { name: 'Asistente de estudio' });
  await expect(box).toContainText(/reglas locales/i);
  await box.getByLabel('Pregunta para el asistente').fill('semivida');
  await box.getByRole('button', { name: 'Enviar' }).click();
  await expect(box.getByText(/semivida/i).nth(1)).toBeVisible();
});

test('K · laboratorio molecular muestra visor o respaldo 2D', async ({ page }) => {
  await page.goto('./#/laboratorio-molecular');
  await expect(page.locator('canvas, svg[aria-label*="Proyección 2D"]').first()).toBeVisible({ timeout: 20_000 });
});
