import type { Page } from '@playwright/test';

/** Marca el aviso inicial como aceptado para ir directamente al contenido. */
export async function skipDisclaimer(page: Page) {
  await page.addInitScript(() => {
    if (!localStorage.getItem('pv3d-settings')) {
      localStorage.setItem('pv3d-settings', JSON.stringify({ state: { theme: 'light', reducedMotion: true, disclaimerAccepted: true, quality3d: 'ahorro' }, version: 1 }));
    }
  });
}

/** Recoge errores de consola y excepciones no capturadas. */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  return errors;
}
