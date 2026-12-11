import { describe, it, expect } from 'vitest';
import { tutorReply } from './tutorEngine';
import { search } from './searchEngine';
import { checkPair, checkAll } from './interactionEngine';
import { evaluateCase } from './caseEvaluationEngine';
import { createShift, shiftSummary } from './shiftEngine';
import { CASES } from '@/data/cases/cases';
import { MONOGRAPHS } from '@/data/drugs/monographs';
import { INTERACTIONS } from '@/data/interactions/interactions';
import { LESSONS } from '@/data/academy/lessons';
import { REFERENCE_MAP } from '@/data/references/references';
import { FAMILY_MAP } from '@/data/drugs/families';
import { PRODUCTS } from '@/data/pharmacy/catalog';
import molecules from '@/data/molecules/molecules.generated.json';

describe('integridad de datos', () => {
  it('≥ 30 monografías con ids únicos, familia y referencias existentes', () => {
    expect(MONOGRAPHS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(MONOGRAPHS.map((m) => m.id)).size).toBe(MONOGRAPHS.length);
    for (const m of MONOGRAPHS) {
      expect(FAMILY_MAP.has(m.familyId), `${m.id} familia ${m.familyId}`).toBe(true);
      expect(m.referenceIds.length, m.id).toBeGreaterThan(0);
      for (const r of m.referenceIds) expect(REFERENCE_MAP.has(r), `${m.id} ref ${r}`).toBe(true);
    }
  });
  it('las interacciones referencian fármacos existentes', () => {
    const ids = new Set(MONOGRAPHS.map((m) => m.id));
    for (const i of INTERACTIONS) for (const d of i.drugs) expect(ids.has(d), `${i.id}: ${d}`).toBe(true);
  });
  it('los productos del catálogo apuntan a monografías', () => {
    const ids = new Set(MONOGRAPHS.map((m) => m.id));
    for (const p of PRODUCTS) expect(ids.has(p.drugId), p.id).toBe(true);
  });
  it('32 lecciones (4 niveles × 8)', () => {
    expect(LESSONS).toHaveLength(32);
    for (const lvl of [1, 2, 3, 4]) expect(LESSONS.filter((l) => l.level === lvl)).toHaveLength(8);
  });
  it('≥ 12 casos clínicos con al menos una pregunta', () => {
    expect(CASES.length).toBeGreaterThanOrEqual(12);
    for (const c of CASES) expect(c.questions.length, c.id).toBeGreaterThan(0);
  });
  it('las moléculas generadas tienen átomos, enlaces y fórmula', () => {
    expect(molecules.molecules.length).toBeGreaterThanOrEqual(20);
    for (const m of molecules.molecules) {
      expect(m.atoms.length).toBeGreaterThan(3);
      for (const b of m.bonds) expect(b.a < m.atoms.length && b.b < m.atoms.length).toBe(true);
    }
  });
});

describe('interacciones', () => {
  it('distingue documentada, no evaluada e información insuficiente', () => {
    expect(checkPair('warfarina', 'naproxeno').status).toBe('documentada');
    expect(checkPair('naproxeno', 'warfarina').status).toBe('documentada');
    expect(checkPair('paracetamol', 'loratadina').status).toBe('no-evaluada');
    expect(checkPair('paracetamol', 'farmaco-inexistente').status).toBe('informacion-insuficiente');
    expect(checkAll(['warfarina', 'naproxeno', 'paracetamol'])).toHaveLength(3);
  });
});

describe('tutor local', () => {
  it('rechaza recomendaciones personales de dosis', () => {
    const r = tutorReply('¿cuánto ibuprofeno debo tomar yo para mi dolor?');
    expect(r.kind).toBe('seguridad');
  });
  it('responde sobre un fármaco del atlas', () => {
    const r = tutorReply('mecanismo de la metformina');
    expect(r.text.toLowerCase()).toContain('metformina');
    expect(r.links.length).toBeGreaterThan(0);
  });
  it('nunca se presenta como IA', () => {
    for (const q of ['hola', 'qué es la semivida', 'xyz']) expect(tutorReply(q).text).not.toMatch(/inteligencia artificial|\bIA\b/);
  });
});

describe('búsqueda', () => {
  it('encuentra fármacos sin tildes y con errores menores', () => {
    expect(search('losartan')[0]?.title.toLowerCase()).toContain('losart');
    expect(search('amoxicilna').some((h) => h.id.includes('amoxicilina'))).toBe(true);
    expect(search('farmacocinetica').length).toBeGreaterThan(0);
  });
});

describe('casos y turnos', () => {
  it('un caso respondido correctamente obtiene la puntuación máxima de preguntas', () => {
    const c = CASES[0]!;
    const answers = Object.fromEntries(c.questions.map((q) => [q.id, q.options.filter((o) => o.correct).map((o) => o.id)]));
    const ev = evaluateCase(c, { answers, requested: c.infoRequests.filter((i) => i.relevant).map((i) => i.id), justification: 'Se revisaron los antecedentes, la medicación actual, la función renal y las interacciones antes de proponer la intervención documentada.' });
    expect(ev.score).toBe(ev.max);
    expect(ev.justificationOk).toBe(true);
  });
  it('los turnos son deterministas por semilla', () => {
    const a = createShift(123, '2026-06-01');
    const b = createShift(123, '2026-06-01');
    expect(a).toEqual(b);
    expect(a.events.length).toBe(7);
    expect(shiftSummary(a).points).toBe(0);
  });
});
