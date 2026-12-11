/**
 * quizEngine — Calificación de preguntas, armado de exámenes y repetición espaciada (SM-2 simplificado).
 */
import type { QuizQuestion, ReviewItem } from '@/types';
import { createRng } from '@/lib/rng';
import { addDays } from '@/lib/format';

export type Answer =
  | { type: 'opcion-multiple' | 'verdadero-falso'; index: number; justification?: number }
  | { type: 'calculo'; value: number }
  | { type: 'asociacion'; mapping: Record<string, string> };

export interface GradeResult {
  correct: boolean;
  /** Fracción de acierto 0–1 (asociación admite crédito parcial). */
  credit: number;
  feedback: string;
}

export function gradeQuestion(q: QuizQuestion, a: Answer): GradeResult {
  switch (q.type) {
    case 'opcion-multiple':
    case 'verdadero-falso': {
      if (a.type !== 'opcion-multiple' && a.type !== 'verdadero-falso') return { correct: false, credit: 0, feedback: 'Tipo de respuesta inválido.' };
      const correct = a.index === q.answerIndex;
      return { correct, credit: correct ? 1 : 0, feedback: q.explanation };
    }
    case 'calculo': {
      if (a.type !== 'calculo' || !q.numericAnswer) return { correct: false, credit: 0, feedback: 'Tipo de respuesta inválido.' };
      const { value, tolerance } = q.numericAnswer;
      if (!Number.isFinite(a.value)) return { correct: false, credit: 0, feedback: 'Introduce un número válido.' };
      const rel = Math.abs(a.value - value) / Math.max(Math.abs(value), 1e-12);
      const correct = rel <= tolerance;
      return { correct, credit: correct ? 1 : 0, feedback: q.explanation };
    }
    case 'asociacion': {
      if (a.type !== 'asociacion' || !q.pairs) return { correct: false, credit: 0, feedback: 'Tipo de respuesta inválido.' };
      const ok = q.pairs.filter((p) => a.mapping[p.left] === p.right).length;
      const credit = ok / q.pairs.length;
      return { correct: credit === 1, credit, feedback: q.explanation };
    }
  }
}

/** Selección reproducible de preguntas. */
export function buildExam(bank: QuizQuestion[], opts: { modules?: string[]; count: number; seed: number; difficulty?: number[] }): QuizQuestion[] {
  const rng = createRng(opts.seed);
  const pool = bank.filter((q) => (!opts.modules?.length || opts.modules.includes(q.moduleId)) && (!opts.difficulty?.length || opts.difficulty.includes(q.difficulty)));
  return rng.shuffle(pool).slice(0, Math.min(opts.count, pool.length));
}

/**
 * SM-2 simplificado. quality: 0–5 (≥ 3 = recordado).
 * Devuelve el nuevo estado del ítem de repaso.
 */
export function scheduleReview(prev: ReviewItem | undefined, questionId: string, quality: number, today: string): ReviewItem {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  const base: ReviewItem = prev ?? { questionId, interval: 0, ease: 2.5, due: today, reps: 0 };
  let { interval, ease, reps } = base;
  if (q < 3) {
    reps = 0;
    interval = 1;
  } else {
    reps += 1;
    interval = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(interval * ease);
  }
  ease = Math.max(1.3, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  return { questionId, interval, ease: Math.round(ease * 100) / 100, reps, due: addDays(today, interval) };
}

export function dueReviews(review: Record<string, ReviewItem>, today: string): ReviewItem[] {
  return Object.values(review).filter((r) => r.due <= today).sort((a, b) => a.due.localeCompare(b.due));
}

/** Nivel a partir de la experiencia acumulada (curva suave). */
export function levelFromXp(xp: number): { level: number; current: number; next: number; progress: number } {
  let level = 1;
  let threshold = 0;
  let step = 100;
  while (xp >= threshold + step) {
    threshold += step;
    level += 1;
    step = Math.round(step * 1.25);
  }
  return { level, current: xp - threshold, next: step, progress: (xp - threshold) / step };
}
