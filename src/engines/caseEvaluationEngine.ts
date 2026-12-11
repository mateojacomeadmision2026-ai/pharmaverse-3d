/**
 * caseEvaluationEngine — Evaluación de casos clínicos ficticios.
 * Puntúa respuestas, solicitudes de información pertinentes y la presencia de una justificación escrita.
 */
import type { ClinicalCase } from '@/types';

export interface CaseAttempt {
  answers: Record<string, string[]>;
  requested: string[];
  justification: string;
}

export interface CaseEvaluation {
  score: number;
  max: number;
  perQuestion: { questionId: string; correct: boolean; credit: number; feedback: string[] }[];
  infoScore: number;
  infoMax: number;
  justificationOk: boolean;
  messages: string[];
}

export function evaluateCase(c: ClinicalCase, a: CaseAttempt): CaseEvaluation {
  const perQuestion = c.questions.map((q) => {
    const chosen = new Set(a.answers[q.id] ?? []);
    const correctIds = q.options.filter((o) => o.correct).map((o) => o.id);
    let credit: number;
    if (q.multiple) {
      const hits = correctIds.filter((id) => chosen.has(id)).length;
      const wrong = [...chosen].filter((id) => !correctIds.includes(id)).length;
      credit = Math.max(0, (hits - wrong) / correctIds.length);
    } else {
      credit = correctIds.some((id) => chosen.has(id)) && chosen.size === 1 ? 1 : 0;
    }
    const feedback = q.options.filter((o) => chosen.has(o.id)).map((o) => `${o.correct ? '✔' : '✘'} ${o.text}: ${o.feedback}`);
    return { questionId: q.id, correct: credit === 1, credit, feedback };
  });
  const relevant = c.infoRequests.filter((r) => r.relevant).map((r) => r.id);
  const requestedRelevant = a.requested.filter((id) => relevant.includes(id)).length;
  const requestedIrrelevant = a.requested.filter((id) => !relevant.includes(id)).length;
  const infoMax = relevant.length * 5;
  const infoScore = Math.max(0, requestedRelevant * 5 - requestedIrrelevant * 2);
  const justificationOk = a.justification.trim().split(/\s+/).length >= 12;
  const qScore = perQuestion.reduce((s, p) => s + p.credit * 20, 0);
  const max = c.questions.length * 20 + infoMax + 10;
  const score = Math.round(qScore + infoScore + (justificationOk ? 10 : 0));
  const messages: string[] = [];
  if (requestedRelevant < relevant.length) messages.push('Hubo información relevante que no solicitaste antes de decidir.');
  if (requestedIrrelevant > 0) messages.push('Solicitar datos no pertinentes consume tiempo clínico: prioriza.');
  if (!justificationOk) messages.push('La justificación es demasiado breve (mínimo ~12 palabras): explica tu razonamiento.');
  return { score, max, perQuestion, infoScore, infoMax, justificationOk, messages };
}
