import { describe, it, expect } from 'vitest';
import { gradeQuestion, buildExam, scheduleReview, dueReviews, levelFromXp } from './quizEngine';
import { QUESTIONS, MODULE_LABELS } from '@/data/questions/questions';
import type { QuizQuestion } from '@/types';

describe('banco de preguntas', () => {
  it('tiene al menos 100 preguntas con ids únicos y estructura válida', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(100);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) {
      expect(MODULE_LABELS[q.moduleId], q.id).toBeTruthy();
      expect(q.explanation.trim().length, q.id).toBeGreaterThan(5);
      if (q.type === 'opcion-multiple') {
        expect(q.options!.length, q.id).toBeGreaterThanOrEqual(2);
        expect(q.answerIndex! < q.options!.length, q.id).toBe(true);
      }
      if (q.type === 'verdadero-falso') expect([0, 1]).toContain(q.answerIndex);
      if (q.type === 'calculo') expect(Number.isFinite(q.numericAnswer!.value), q.id).toBe(true);
      if (q.type === 'asociacion') expect(q.pairs!.length, q.id).toBeGreaterThanOrEqual(2);
    }
  });
  it('incluye los cuatro tipos de pregunta', () => {
    const types = new Set(QUESTIONS.map((q) => q.type));
    for (const t of ['opcion-multiple', 'verdadero-falso', 'calculo', 'asociacion']) expect(types.has(t as QuizQuestion['type'])).toBe(true);
  });
});

describe('gradeQuestion', () => {
  const mc: QuizQuestion = { id: 'x', moduleId: 'm', type: 'opcion-multiple', difficulty: 1, prompt: '', options: ['a', 'b'], answerIndex: 1, explanation: 'porque sí', tags: [] };
  it('opción múltiple', () => {
    expect(gradeQuestion(mc, { type: 'opcion-multiple', index: 1 }).correct).toBe(true);
    expect(gradeQuestion(mc, { type: 'opcion-multiple', index: 0 }).credit).toBe(0);
  });
  it('cálculo con tolerancia relativa', () => {
    const q: QuizQuestion = { ...mc, type: 'calculo', numericAnswer: { value: 6.93, tolerance: 0.02, unit: 'h' } };
    expect(gradeQuestion(q, { type: 'calculo', value: 7.0 }).correct).toBe(true);
    expect(gradeQuestion(q, { type: 'calculo', value: 7.2 }).correct).toBe(false);
    expect(gradeQuestion(q, { type: 'calculo', value: Number.NaN }).correct).toBe(false);
  });
  it('asociación con crédito parcial', () => {
    const q: QuizQuestion = { ...mc, type: 'asociacion', pairs: [{ left: 'a', right: '1' }, { left: 'b', right: '2' }] };
    expect(gradeQuestion(q, { type: 'asociacion', mapping: { a: '1', b: '1' } }).credit).toBe(0.5);
    expect(gradeQuestion(q, { type: 'asociacion', mapping: { a: '1', b: '2' } }).correct).toBe(true);
  });
  it('las preguntas de cálculo del banco aceptan su propia respuesta', () => {
    for (const q of QUESTIONS.filter((x) => x.type === 'calculo')) expect(gradeQuestion(q, { type: 'calculo', value: q.numericAnswer!.value }).correct).toBe(true);
  });
});

describe('buildExam y repaso espaciado', () => {
  it('es reproducible con la misma semilla y respeta filtros', () => {
    const a = buildExam(QUESTIONS, { count: 10, seed: 42 });
    const b = buildExam(QUESTIONS, { count: 10, seed: 42 });
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    const pk = buildExam(QUESTIONS, { count: 5, seed: 1, modules: ['farmacocinetica'] });
    expect(pk.every((q) => q.moduleId === 'farmacocinetica')).toBe(true);
  });
  it('SM-2: intervalos 1 → 6 → ×EF y reinicio al fallar', () => {
    let r = scheduleReview(undefined, 'q', 5, '2026-01-01');
    expect(r.interval).toBe(1);
    expect(r.due).toBe('2026-01-02');
    r = scheduleReview(r, 'q', 5, '2026-01-02');
    expect(r.interval).toBe(6);
    const third = scheduleReview(r, 'q', 4, '2026-01-08');
    expect(third.interval).toBe(Math.round(6 * r.ease));
    const fail = scheduleReview(third, 'q', 1, '2026-01-20');
    expect(fail.interval).toBe(1);
    expect(fail.reps).toBe(0);
    expect(fail.ease).toBeGreaterThanOrEqual(1.3);
    expect(dueReviews({ q: fail }, '2026-01-21')).toHaveLength(1);
    expect(dueReviews({ q: fail }, '2026-01-20')).toHaveLength(0);
  });
  it('niveles por XP', () => {
    expect(levelFromXp(0).level).toBe(1);
    expect(levelFromXp(100).level).toBe(2);
    expect(levelFromXp(99).progress).toBeCloseTo(0.99);
  });
});
