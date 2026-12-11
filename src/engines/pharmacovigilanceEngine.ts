/**
 * Algoritmo de Naranjo (Naranjo et al., Clin Pharmacol Ther 1981) para estimar la probabilidad
 * de que un evento adverso se deba a un medicamento. Uso educativo con pacientes ficticios.
 */
export type NaranjoAnswer = 'si' | 'no' | 'nose';

export interface NaranjoItem {
  id: number;
  question: string;
  scores: Record<NaranjoAnswer, number>;
}

export const NARANJO_ITEMS: NaranjoItem[] = [
  { id: 1, question: '¿Existen notificaciones concluyentes previas sobre esta reacción?', scores: { si: 1, no: 0, nose: 0 } },
  { id: 2, question: '¿El evento adverso apareció después de administrar el medicamento sospechoso?', scores: { si: 2, no: -1, nose: 0 } },
  { id: 3, question: '¿La reacción mejoró al suspender el medicamento o al administrar un antagonista específico?', scores: { si: 1, no: 0, nose: 0 } },
  { id: 4, question: '¿La reacción reapareció al readministrar el medicamento?', scores: { si: 2, no: -1, nose: 0 } },
  { id: 5, question: '¿Existen causas alternativas (distintas del medicamento) que podrían haber causado la reacción por sí mismas?', scores: { si: -1, no: 2, nose: 0 } },
  { id: 6, question: '¿Reapareció la reacción al administrar un placebo?', scores: { si: -1, no: 1, nose: 0 } },
  { id: 7, question: '¿Se detectó el medicamento en sangre (u otros fluidos) en concentraciones tóxicas?', scores: { si: 1, no: 0, nose: 0 } },
  { id: 8, question: '¿La reacción fue más intensa al aumentar la dosis o menos intensa al disminuirla?', scores: { si: 1, no: 0, nose: 0 } },
  { id: 9, question: '¿Tuvo el paciente una reacción similar al mismo medicamento o a uno parecido en alguna exposición previa?', scores: { si: 1, no: 0, nose: 0 } },
  { id: 10, question: '¿Se confirmó el evento adverso mediante alguna evidencia objetiva?', scores: { si: 1, no: 0, nose: 0 } },
];

export type NaranjoCategory = 'definida' | 'probable' | 'posible' | 'dudosa';

export function naranjoScore(answers: Record<number, NaranjoAnswer>): { score: number; category: NaranjoCategory; complete: boolean } {
  let score = 0;
  let answered = 0;
  for (const item of NARANJO_ITEMS) {
    const a = answers[item.id];
    if (a) {
      answered++;
      score += item.scores[a];
    }
  }
  const category: NaranjoCategory = score >= 9 ? 'definida' : score >= 5 ? 'probable' : score >= 1 ? 'posible' : 'dudosa';
  return { score, category, complete: answered === NARANJO_ITEMS.length };
}
