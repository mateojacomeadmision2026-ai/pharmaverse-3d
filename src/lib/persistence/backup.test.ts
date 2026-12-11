import { describe, it, expect, beforeEach } from 'vitest';
import { createBackup, parseBackup, importBackupText, wipeAllData } from './backup';
import { useProgress } from '@/stores/progressStore';
import { usePharmacy } from '@/stores/pharmacyStore';

describe('respaldo JSON (Zod)', () => {
  beforeEach(async () => { await wipeAllData(); usePharmacy.getState().ensureInit(); });

  it('exporta y vuelve a importar sin pérdida', () => {
    useProgress.getState().completeLesson('intro-farmacia', []);
    const text = JSON.stringify(createBackup());
    useProgress.getState().reset();
    expect(useProgress.getState().xp).toBe(0);
    const r = importBackupText(text);
    expect(r.ok).toBe(true);
    expect(useProgress.getState().completedLessons).toContain('intro-farmacia');
    expect(useProgress.getState().xp).toBe(50);
  });

  it('rechaza JSON inválido y formatos ajenos sin modificar el estado', () => {
    useProgress.getState().addXp(30);
    expect(parseBackup('no es json').ok).toBe(false);
    const r = importBackupText(JSON.stringify({ format: 'otro', version: 1 }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.length).toBeGreaterThan(0);
    expect(useProgress.getState().xp).toBe(30);
  });

  it('rechaza tipos incorrectos dentro de los datos', () => {
    const b = createBackup() as unknown as { data: { progress: { xp: unknown } } };
    b.data.progress.xp = 'mucho';
    expect(parseBackup(JSON.stringify(b)).ok).toBe(false);
  });

  it('borrar todo devuelve el estado inicial', async () => {
    useProgress.getState().addXp(500);
    await wipeAllData();
    expect(useProgress.getState().xp).toBe(0);
  });
});
