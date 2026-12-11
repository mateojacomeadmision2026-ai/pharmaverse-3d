import { describe, it, expect } from 'vitest';
import { percentWV, molarity, dilution, mixConcentration, halfLifeCalc, clearanceCalc, clearanceFromAuc, vdCalc, fitMonoexponential, descriptiveStats, bioequivalence, cockcroftGault, t95 } from './calculatorEngine';
import { convert, DimensionError, unitsOf } from './units';
import { fractionIonized, logD, beerLambert, linearRegression, retentionFactor, resolution, lipinski } from './chemistryEngine';
import { noyesWhitney, stokesVelocity, hlbMix, hlbBlend, arrheniusExtrapolate, t90FirstOrder, t90ZeroOrder, assessFormulation } from './formulationEngine';
import { quantalResponse, doseForFraction, safetyIndices, michaelisMenten } from './toxicologyEngine';
import { naranjoScore, NARANJO_ITEMS } from './pharmacovigilanceEngine';

describe('unidades', () => {
  it('convierte dentro de la misma dimensión', () => {
    expect(convert(1, 'g', 'mg')).toBeCloseTo(1000, 10);
    expect(convert(500, 'mL', 'L')).toBeCloseTo(0.5, 12);
    expect(convert(1, 'mg/mL', 'g/L')).toBeCloseTo(1, 12);
    expect(convert(1, '% p/v', 'mg/mL')).toBeCloseTo(10, 12);
    expect(convert(100, 'mL/min', 'L/h')).toBeCloseTo(6, 12);
    expect(convert(1, 'd', 'h')).toBe(24);
  });
  it('rechaza conversiones dimensionalmente inválidas', () => {
    expect(() => convert(1, 'mg', 'mL')).toThrow(DimensionError);
    expect(() => convert(1, 'xx', 'mL')).toThrow();
    expect(unitsOf('tiempo')).toContain('min');
  });
});

describe('calculadoras farmacéuticas', () => {
  it('% p/v y molaridad', () => {
    expect(percentWV(0.9, 100).value).toBeCloseTo(0.9, 12);
    expect(molarity(5.844, 58.44, 1).value).toBeCloseTo(0.1, 10);
  });
  it('dilución C1V1 = C2V2 resuelve la incógnita', () => {
    const r = dilution(10, null, 2, 500);
    expect(r.solved).toBe('v1');
    expect(r.value).toBeCloseTo(100, 12);
    expect(dilution(10, 100, null, 500).value).toBeCloseTo(2, 12);
    expect(() => dilution(10, 100, 2, 500)).toThrow();
  });
  it('mezcla de concentraciones', () => {
    expect(mixConcentration(10, 100, 2, 300).value).toBeCloseTo(4, 12);
  });
  it('semivida, aclaramiento y Vd', () => {
    const h = halfLifeCalc(6, 12);
    expect(h.fraction).toBeCloseTo(0.25, 12);
    expect(clearanceCalc(0.1, 50).value).toBeCloseTo(5, 12);
    expect(clearanceFromAuc(500, 100).value).toBeCloseTo(5, 12);
    expect(vdCalc(500, 10).value).toBeCloseTo(50, 12);
  });
  it('ajuste monoexponencial recupera parámetros exactos', () => {
    const ke = 0.15, c0 = 12;
    const pts = [0.5, 1, 2, 4, 8, 12].map((t) => ({ t, c: c0 * Math.exp(-ke * t) }));
    const fit = fitMonoexponential(pts, 600);
    expect(fit.ke).toBeCloseTo(ke, 10);
    expect(fit.c0).toBeCloseTo(c0, 8);
    expect(fit.vd!).toBeCloseTo(50, 6);
    expect(fit.r2).toBeCloseTo(1, 10);
  });
  it('estadística descriptiva', () => {
    const s = descriptiveStats([2, 4, 4, 4, 5, 5, 7, 9]);
    expect(s.mean).toBe(5);
    expect(s.median).toBe(4.5);
    expect(s.sd).toBeCloseTo(2.13809, 4);
  });
  it('bioequivalencia: datos idénticos → GMR 1 e IC degenerado', () => {
    const t = [100, 110, 95, 120, 105];
    const r = bioequivalence(t, t);
    expect(r.gmr).toBeCloseTo(1, 12);
    expect(r.bioequivalent).toBe(true);
    const off = bioequivalence(t.map((x) => x * 1.4), t);
    expect(off.bioequivalent).toBe(false);
    expect(t95(10)).toBe(1.812);
  });
  it('Cockcroft–Gault', () => {
    expect(cockcroftGault(60, 72, 1, 'M').value).toBeCloseTo(80, 10);
    expect(cockcroftGault(60, 72, 1, 'F').value).toBeCloseTo(68, 10);
  });
});

describe('química', () => {
  it('Henderson–Hasselbalch: 50 % ionizado en pH = pKa', () => {
    expect(fractionIonized(4.5, 4.5, 'acido')).toBeCloseTo(0.5, 12);
    expect(fractionIonized(7.5, 4.5, 'acido')).toBeCloseTo(1000 / 1001, 10);
    expect(fractionIonized(7.5, 9.5, 'base')).toBeCloseTo(100 / 101, 10);
  });
  it('logD ≤ logP', () => {
    expect(logD(3, 7.4, 4.4, 'acido')).toBeCloseTo(3 - Math.log10(1 + 1000), 10);
    expect(logD(2, 2, 9, 'acido')).toBeCloseTo(2, 5);
  });
  it('Beer–Lambert y regresión lineal', () => {
    expect(beerLambert(1000, 1, 0.0005)).toBeCloseTo(0.5, 12);
    const r = linearRegression([0, 1, 2, 3], [1, 3, 5, 7]);
    expect(r.slope).toBeCloseTo(2, 12);
    expect(r.intercept).toBeCloseTo(1, 12);
    expect(r.r2).toBeCloseTo(1, 12);
  });
  it('cromatografía', () => {
    expect(retentionFactor(6, 2)).toBeCloseTo(2, 12);
    expect(resolution(5, 6, 0.4, 0.4)).toBeCloseTo(2.5, 12);
  });
  it('Lipinski', () => {
    expect(lipinski({ mw: 180, logP: 1.2, hbd: 1, hba: 4 }).passes).toBe(true);
    expect(lipinski({ mw: 800, logP: 7, hbd: 1, hba: 4 }).passes).toBe(false);
  });
});

describe('farmacotecnia', () => {
  it('Noyes–Whitney tiende a la masa disoluble máxima', () => {
    const r = noyesWhitney({ D: 5e-10, A: 1e-3, h: 5e-5, V: 9e-4, Cs: 1, dose: 0.5e-3 }, 3600);
    expect(r.points[0]!.pct).toBe(0);
    expect(r.points.at(-1)!.pct).toBeLessThanOrEqual(100 + 1e-9);
    for (let i = 1; i < r.points.length; i++) expect(r.points[i]!.pct).toBeGreaterThanOrEqual(r.points[i - 1]!.pct);
  });
  it('Stokes: proporcional a r² y nula si las densidades son iguales', () => {
    const v1 = stokesVelocity(1e-6, 1200, 1000, 1e-3);
    expect(stokesVelocity(2e-6, 1200, 1000, 1e-3) / v1).toBeCloseTo(4, 10);
    expect(stokesVelocity(1e-6, 1000, 1000, 1e-3)).toBe(0);
  });
  it('HLB de mezclas', () => {
    expect(hlbMix([{ hlb: 15, mass: 1 }, { hlb: 4.3, mass: 1 }])).toBeCloseTo(9.65, 10);
    expect(hlbBlend(10, 15, 5)).toBeCloseTo(0.5, 12);
    expect(hlbBlend(20, 15, 5)).toBeNull();
  });
  it('Arrhenius y t90', () => {
    expect(arrheniusExtrapolate(0.01, 313.15, 313.15, 80000)).toBeCloseTo(0.01, 12);
    expect(arrheniusExtrapolate(0.01, 313.15, 298.15, 80000)).toBeLessThan(0.01);
    expect(t90FirstOrder(0.0105)).toBeCloseTo(10.03, 1);
    expect(t90ZeroOrder(100, 2)).toBe(5);
  });
  it('evaluación conceptual de formulaciones detecta componentes faltantes', () => {
    const a = assessFormulation('comprimido', [{ id: 'api', pct: 100 }]);
    expect(a.missingRequired.length).toBeGreaterThan(0);
    const b = assessFormulation('comprimido', [{ id: 'api', pct: 50 }, { id: 'mcc', pct: 40 }]);
    expect(b.warnings.some((w) => w.includes('100'))).toBe(true);
  });
});

describe('toxicología', () => {
  it('respuesta cuantal y su inversa', () => {
    expect(quantalResponse(10, 10, 3)).toBeCloseTo(0.5, 12);
    expect(quantalResponse(doseForFraction(0.9, 10, 2), 10, 2)).toBeCloseTo(0.9, 10);
    expect(quantalResponse(0, 10, 2)).toBe(0);
  });
  it('índices de seguridad', () => {
    const s = safetyIndices(10, 100, 3, 3);
    expect(s.ti).toBe(10);
    expect(s.csm).toBeLessThan(s.ti);
  });
  it('Michaelis–Menten: más lento que la aproximación lineal con C ≫ Km y similar con C ≪ Km', () => {
    const high = michaelisMenten(100, 10, 5, 10);
    expect(high.at(-1)!.mm).toBeGreaterThan(high.at(-1)!.linear);
    const low = michaelisMenten(0.01, 10, 100, 10);
    expect(Math.abs(low.at(-1)!.mm - low.at(-1)!.linear) / low.at(-1)!.linear).toBeLessThan(0.01);
  });
});

describe('Naranjo', () => {
  it('tiene 10 ítems y clasifica por puntaje', () => {
    expect(NARANJO_ITEMS).toHaveLength(10);
    const all = (a: 'si' | 'no' | 'nose') => Object.fromEntries(NARANJO_ITEMS.map((i) => [i.id, a]));
    expect(naranjoScore(all('nose'))).toEqual({ score: 0, category: 'dudosa', complete: true });
    // máximo teórico: 1+2+1+2+2+1+1+1+1+1 = 13
    const max = Object.fromEntries(NARANJO_ITEMS.map((i) => [i.id, i.scores.si >= i.scores.no ? 'si' : 'no'])) as Record<number, 'si' | 'no'>;
    expect(naranjoScore(max).score).toBe(13);
    expect(naranjoScore(max).category).toBe('definida');
    expect(naranjoScore({ 1: 'si', 2: 'si', 3: 'si', 5: 'no' })).toMatchObject({ score: 6, category: 'probable', complete: false });
  });
});
