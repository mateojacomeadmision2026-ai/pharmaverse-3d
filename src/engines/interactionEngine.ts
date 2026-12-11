/**
 * interactionEngine — Consulta educativa de interacciones sobre una base local curada.
 * Distingue explícitamente tres estados: documentada / no evaluada / información insuficiente.
 * La ausencia de un registro NUNCA significa que la combinación sea segura.
 */
import type { DrugInteraction } from '@/types';
import { INTERACTION_INDEX, interactionKey } from '@/data/interactions/interactions';
import { MONOGRAPH_MAP } from '@/data/drugs/monographs';

export type PairStatus = 'documentada' | 'no-evaluada' | 'informacion-insuficiente';

export interface PairResult {
  a: string;
  b: string;
  status: PairStatus;
  interaction?: DrugInteraction;
  note: string;
}

export function checkPair(a: string, b: string): PairResult {
  const knownA = MONOGRAPH_MAP.has(a);
  const knownB = MONOGRAPH_MAP.has(b);
  if (!knownA || !knownB) {
    return { a, b, status: 'informacion-insuficiente', note: 'Al menos uno de los principios activos no está en la base local: no hay información suficiente para evaluar la combinación.' };
  }
  const hit = INTERACTION_INDEX.get(interactionKey(a, b));
  if (hit) return { a, b, status: 'documentada', interaction: hit, note: hit.summary };
  return { a, b, status: 'no-evaluada', note: 'No hay un registro en esta base educativa. Eso NO significa que la combinación sea compatible: debe verificarse en fuentes profesionales actualizadas.' };
}

/** Evalúa todos los pares de una lista (sin repetir). */
export function checkAll(drugIds: string[]): PairResult[] {
  const ids = [...new Set(drugIds)];
  const out: PairResult[] = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) out.push(checkPair(ids[i]!, ids[j]!));
  const order: Record<PairStatus, number> = { documentada: 0, 'informacion-insuficiente': 1, 'no-evaluada': 2 };
  const rel = { alta: 0, moderada: 1, baja: 2 } as const;
  return out.sort((x, y) => order[x.status] - order[y.status] || (x.interaction && y.interaction ? rel[x.interaction.relevance] - rel[y.interaction.relevance] : 0));
}
