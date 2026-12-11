import { describe, it, expect } from 'vitest';
import { simulateSingleDose, simulateMultipleDose, concentrationOral, concentrationIv, tmaxOral, trapezoidAuc, validatePk, PkValidationError, halfLifeFromKe, keFromHalfLife, concentrationInfusion } from './pkEngine';

describe('pkEngine — relaciones básicas', () => {
  it('t½ = ln2/ke y es inversa de keFromHalfLife', () => {
    expect(halfLifeFromKe(0.1)).toBeCloseTo(6.9315, 4);
    expect(keFromHalfLife(halfLifeFromKe(0.37))).toBeCloseTo(0.37, 10);
  });
  it('ke = CL/Vd', () => {
    const r = simulateSingleDose({ route: 'iv-bolo', dose: 500, vd: 50, cl: 5 }, { tEnd: 24 });
    expect(r.ke).toBeCloseTo(0.1, 12);
    expect(r.halfLife).toBeCloseTo(Math.LN2 / 0.1, 10);
  });
});

describe('pkEngine — bolo IV', () => {
  const p = { route: 'iv-bolo' as const, dose: 500, vd: 50, cl: 5 };
  it('C(0) = D/Vd y la concentración cae a la mitad en una semivida', () => {
    const ke = 0.1;
    expect(concentrationIv(0, 500, 50, ke)).toBe(10);
    expect(concentrationIv(Math.LN2 / ke, 500, 50, ke)).toBeCloseTo(5, 10);
  });
  it('AUC∞ analítica = D/CL y la de trapecios converge', () => {
    const r = simulateSingleDose(p, { tEnd: 120, samples: 4001 });
    expect(r.aucInf).toBeCloseTo(100, 10);
    expect(r.aucTrapezoid).toBeCloseTo(100, 0);
    expect(Math.abs(r.aucTrapezoid - 100) / 100).toBeLessThan(0.005);
    expect(r.cmax).toBe(10);
    expect(r.tmax).toBe(0);
  });
  it('es determinista', () => {
    const a = simulateSingleDose(p, { tEnd: 24 });
    const b = simulateSingleDose(p, { tEnd: 24 });
    expect(a).toEqual(b);
  });
  it('advierte si el horizonte es corto', () => {
    expect(simulateSingleDose(p, { tEnd: 5 }).warnings.length).toBeGreaterThan(0);
  });
});

describe('pkEngine — oral de primer orden', () => {
  it('Tmax analítico coincide con el máximo numérico', () => {
    const ka = 1.2, ke = 0.2;
    const tmax = tmaxOral(ka, ke);
    expect(tmax).toBeCloseTo(Math.log(ka / ke) / (ka - ke), 12);
    const c = (t: number) => concentrationOral(t, 400, 40, ke, ka, 0.8);
    expect(c(tmax)).toBeGreaterThan(c(tmax - 0.01));
    expect(c(tmax)).toBeGreaterThan(c(tmax + 0.01));
  });
  it('C(0) = 0 y AUC∞ = F·D/CL', () => {
    const r = simulateSingleDose({ route: 'oral', dose: 400, vd: 40, cl: 8, f: 0.8, ka: 1.2 }, { tEnd: 80, samples: 4001 });
    expect(r.points[0]!.c).toBe(0);
    expect(r.aucInf).toBeCloseTo(40, 10);
    expect(Math.abs(r.aucTrapezoid - 40) / 40).toBeLessThan(0.005);
  });
  it('caso límite ka = ke: continuidad con el caso general', () => {
    const k = 0.3;
    const limit = concentrationOral(2, 100, 10, k, k, 1);
    expect(limit).toBeCloseTo((100 * k * 2 * Math.exp(-k * 2)) / 10, 12);
    const near = concentrationOral(2, 100, 10, k, k * (1 + 1e-4), 1);
    expect(Math.abs(near - limit) / limit).toBeLessThan(1e-3);
    expect(tmaxOral(k, k)).toBeCloseTo(1 / k, 10);
    expect(Number.isFinite(limit)).toBe(true);
  });
  it('detecta flip-flop (ka < ke)', () => {
    const r = simulateSingleDose({ route: 'oral', dose: 100, vd: 10, cl: 5, f: 1, ka: 0.1 }, { tEnd: 100 });
    expect(r.warnings.some((w) => w.includes('flip-flop'))).toBe(true);
  });
});

describe('pkEngine — infusión', () => {
  it('se aproxima a R0/CL durante una infusión larga y AUC∞ = D/CL', () => {
    const ke = 0.5, vd = 20, dose = 1000, T = 100;
    const cl = ke * vd;
    expect(concentrationInfusion(T, dose, vd, ke, T)).toBeCloseTo(dose / T / cl, 6);
    const r = simulateSingleDose({ route: 'iv-bolo', dose, vd, cl }, { tEnd: 140, infusionDuration: 2, samples: 4001 });
    expect(Math.abs(r.aucTrapezoid - dose / cl) / (dose / cl)).toBeLessThan(0.005);
    expect(r.tmax).toBe(2);
  });
});

describe('pkEngine — validación', () => {
  it('rechaza parámetros no positivos y F fuera de rango', () => {
    expect(validatePk({ route: 'iv-bolo', dose: 0, vd: 1, cl: 1 })).toHaveLength(1);
    expect(validatePk({ route: 'oral', dose: 1, vd: 1, cl: 1, f: 1.2, ka: 1 })).toHaveLength(1);
    expect(validatePk({ route: 'oral', dose: 1, vd: -1, cl: Number.NaN, f: 0.5, ka: 0 })).toHaveLength(3);
    expect(() => simulateSingleDose({ route: 'iv-bolo', dose: 1, vd: 0, cl: 1 }, { tEnd: 10 })).toThrow(PkValidationError);
  });
});

describe('pkEngine — dosis múltiples', () => {
  it('factor de acumulación, Css promedio y Css max/min analíticos (IV)', () => {
    const p = { route: 'iv-bolo' as const, dose: 100, vd: 20, cl: 2 };
    const r = simulateMultipleDose(p, { tau: 8, doses: 30, tEnd: 240 });
    const ke = 0.1;
    expect(r.accumulationFactor).toBeCloseTo(1 / (1 - Math.exp(-ke * 8)), 12);
    expect(r.cssAvg).toBeCloseTo(100 / (2 * 8), 12);
    expect(r.cssMax!).toBeCloseTo(5 * r.accumulationFactor, 10);
    // El pico tras muchas dosis converge al Css,max analítico
    expect(Math.abs(r.peakObserved - r.cssMax!) / r.cssMax!).toBeLessThan(0.01);
    expect(r.timeTo90).toBeCloseTo(Math.log(10) / ke, 10);
  });
  it('superposición: una sola dosis coincide con el modelo simple', () => {
    const p = { route: 'oral' as const, dose: 200, vd: 30, cl: 3, f: 0.7, ka: 1 };
    const multi = simulateMultipleDose(p, { tau: 1000, doses: 1, tEnd: 24, samples: 50 });
    for (const pt of multi.points) expect(pt.c).toBeCloseTo(concentrationOral(pt.t, 200, 30, 0.1, 1, 0.7), 12);
  });
  it('trapezoidAuc de una recta es exacta', () => {
    expect(trapezoidAuc([{ t: 0, c: 0 }, { t: 2, c: 4 }, { t: 4, c: 0 }])).toBe(8);
  });
});
