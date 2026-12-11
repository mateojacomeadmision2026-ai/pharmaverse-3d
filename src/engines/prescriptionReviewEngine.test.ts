import { describe, it, expect } from 'vitest';
import { reviewPrescription, gradeReview } from './prescriptionReviewEngine';
import { RX_TEMPLATES, buildPrescription } from '@/data/pharmacy/scenarios';
import { PATIENT_MAP, PRODUCTS } from '@/data/pharmacy/catalog';

const today = '2026-06-01';
const review = (id: string) => {
  const t = RX_TEMPLATES.find((r) => r.id === id)!;
  const rx = buildPrescription(t, today);
  return reviewPrescription(rx, PATIENT_MAP.get(rx.patientId)!, PRODUCTS, today);
};
const kinds = (id: string) => new Set(review(id).issues.map((i) => i.kind));

describe('prescriptionReviewEngine — escenarios curados', () => {
  it('todas las recetas apuntan a pacientes existentes', () => {
    for (const t of RX_TEMPLATES) expect(PATIENT_MAP.has(t.patientId)).toBe(true);
  });
  it('RX-0101 receta correcta: se puede dispensar', () => {
    const r = review('RX-0101');
    expect(r.issues.filter((i) => i.severity !== 'info')).toHaveLength(0);
    expect(r.acceptableDecisions).toContain('dispensar');
    expect(r.matches[0]!.length).toBeGreaterThan(0);
  });
  it('RX-0102 detecta alergia a penicilinas', () => {
    expect(kinds('RX-0102').has('alergia')).toBe(true);
    expect(review('RX-0102').acceptableDecisions).toEqual(['contactar-prescriptor']);
  });
  it('RX-0104 detecta interacción warfarina + AINE', () => {
    expect(kinds('RX-0104').has('interaccion')).toBe(true);
  });
  it('RX-0105 detecta forma incoherente con instrucciones en mL', () => {
    expect(kinds('RX-0105').has('presentacion-incorrecta')).toBe(true);
  });
  it('RX-0108 detecta duplicidad IECA + ARA II', () => {
    expect(kinds('RX-0108').has('duplicidad')).toBe(true);
  });
  it('cada plantilla genera una revisión con al menos una decisión válida', () => {
    for (const t of RX_TEMPLATES) {
      const r = review(t.id);
      expect(r.acceptableDecisions.length).toBeGreaterThan(0);
    }
  });
  it('la receta caducada o sin registro no se dispensa', () => {
    const caducadas = RX_TEMPLATES.filter((t) => t.daysAgo > 30).map((t) => review(t.id));
    expect(caducadas.length).toBeGreaterThan(0);
    for (const r of caducadas) expect(r.acceptableDecisions).toEqual(['no-dispensar']);
    const sinRegistro = RX_TEMPLATES.filter((t) => !t.prescriberLicense).map((t) => review(t.id));
    expect(sinRegistro.length).toBeGreaterThan(0);
    for (const r of sinRegistro) expect(r.acceptableDecisions).toEqual(['no-dispensar']);
  });
});

describe('gradeReview', () => {
  it('puntúa detecciones, penaliza falsos positivos y premia la decisión correcta', () => {
    const r = review('RX-0102');
    const perfect = gradeReview(r, ['alergia'], 'contactar-prescriptor');
    expect(perfect.decisionCorrect).toBe(true);
    expect(perfect.missed).toEqual([]);
    const bad = gradeReview(r, ['duplicidad'], 'dispensar');
    expect(bad.decisionCorrect).toBe(false);
    expect(bad.falsePositives).toEqual(['duplicidad']);
    expect(bad.score).toBe(0);
    expect(perfect.score).toBeGreaterThan(bad.score);
  });
});
