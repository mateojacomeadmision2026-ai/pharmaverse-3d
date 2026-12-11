import { describe, it, expect } from 'vitest';
import { emaxEffect, concentrationForFraction, competitiveShift, noncompetitiveScale, partialAgonist, schild, validatePd, doseResponseTable } from './pdEngine';

const p = { e0: 0, emax: 100, ec50: 10, hill: 1 };

describe('pdEngine', () => {
  it('E(EC50) = E0 + Emax/2 para cualquier n', () => {
    for (const hill of [0.5, 1, 2, 4]) expect(emaxEffect(10, { ...p, hill, e0: 5 })).toBeCloseTo(55, 10);
  });
  it('E(0) = E0 y tiende a E0 + Emax', () => {
    expect(emaxEffect(0, { ...p, e0: 7 })).toBe(7);
    expect(emaxEffect(1e9, p)).toBeCloseTo(100, 5);
  });
  it('es monótona creciente si Emax > 0', () => {
    let prev = -Infinity;
    for (const c of [0.1, 1, 5, 10, 50, 100]) {
      const e = emaxEffect(c, { ...p, hill: 2 });
      expect(e).toBeGreaterThan(prev);
      prev = e;
    }
  });
  it('EC_f es la inversa de la ecuación', () => {
    const q = { ...p, hill: 1.7 };
    const c90 = concentrationForFraction(0.9, q);
    expect(emaxEffect(c90, q)).toBeCloseTo(90, 8);
    expect(concentrationForFraction(0.9, p)).toBeCloseTo(90, 10);
    expect(() => concentrationForFraction(1, p)).toThrow();
  });
  it('antagonismo competitivo: desplaza EC50, mantiene Emax', () => {
    const s = competitiveShift(p, 8, 2);
    expect(s.ec50).toBe(50);
    expect(s.emax).toBe(100);
    expect(schild(8, 2).doseRatio).toBe(5);
    expect(schild(8, 1e-9).pA2).toBeCloseTo(9, 10);
  });
  it('antagonismo no competitivo reduce Emax; agonista parcial escala Emax', () => {
    expect(noncompetitiveScale(p, 2, 2).emax).toBe(50);
    expect(partialAgonist(p, 0.4).emax).toBe(40);
    expect(partialAgonist(p, 2).emax).toBe(100);
  });
  it('valida parámetros', () => {
    expect(validatePd({ ...p, ec50: 0 })).toHaveLength(1);
    expect(validatePd({ ...p, hill: -1 })).toHaveLength(1);
  });
  it('tabla de curvas incluye las series', () => {
    const t = doseResponseTable([{ key: 'a', params: p }], 0.1, 1000, 5);
    expect(t).toHaveLength(5);
    expect(t[0]!.a).toBeLessThan(t[4]!.a!);
  });
});
