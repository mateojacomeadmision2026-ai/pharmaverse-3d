/**
 * pdEngine — Modelos farmacodinámicos educativos.
 * Ecuación Emax sigmoide (Hill):  E(C) = E0 + Emax·Cⁿ / (EC50ⁿ + Cⁿ)
 *  - E0: efecto basal (sin fármaco)
 *  - Emax: efecto máximo atribuible al fármaco
 *  - EC50: concentración que produce el 50 % de Emax (medida de potencia)
 *  - n: coeficiente de Hill (pendiente de la curva)
 * Unidades de concentración arbitrarias (p. ej., nM) y efecto en % de respuesta máxima del sistema.
 * Los parámetros son ficticios: no representan propiedades clínicas de medicamentos reales.
 */
import type { PharmacodynamicParameters } from '@/types';

export function validatePd(p: PharmacodynamicParameters): string[] {
  const issues: string[] = [];
  if (!Number.isFinite(p.e0)) issues.push('E0 debe ser un número.');
  if (!Number.isFinite(p.emax)) issues.push('Emax debe ser un número.');
  if (!(p.ec50 > 0)) issues.push('EC50 debe ser positiva.');
  if (!(p.hill > 0)) issues.push('El coeficiente de Hill debe ser positivo.');
  return issues;
}

export function emaxEffect(c: number, p: PharmacodynamicParameters): number {
  if (c <= 0) return p.e0;
  const cn = Math.pow(c, p.hill);
  return p.e0 + (p.emax * cn) / (Math.pow(p.ec50, p.hill) + cn);
}

/** Concentración que produce la fracción f (0–1) de Emax: EC_f = EC50·(f/(1−f))^(1/n). */
export function concentrationForFraction(f: number, p: PharmacodynamicParameters): number {
  if (!(f > 0 && f < 1)) throw new Error('La fracción debe estar entre 0 y 1 (exclusivos).');
  return p.ec50 * Math.pow(f / (1 - f), 1 / p.hill);
}

/** Antagonismo competitivo (superable): EC50 aparente = EC50·(1 + [B]/KB). */
export function competitiveShift(p: PharmacodynamicParameters, antagonist: number, kb: number): PharmacodynamicParameters {
  return { ...p, ec50: p.ec50 * (1 + antagonist / kb) };
}

/** Antagonismo no competitivo (modelo simplificado): Emax aparente = Emax·KB/(KB + [B]). */
export function noncompetitiveScale(p: PharmacodynamicParameters, antagonist: number, kb: number): PharmacodynamicParameters {
  return { ...p, emax: (p.emax * kb) / (kb + antagonist) };
}

/** Agonista parcial: actividad intrínseca α (0–1) escala el Emax del sistema. */
export function partialAgonist(p: PharmacodynamicParameters, alpha: number): PharmacodynamicParameters {
  return { ...p, emax: p.emax * Math.min(1, Math.max(0, alpha)) };
}

/** Razón de dosis de Schild y pA2 para un antagonista competitivo. */
export function schild(antagonist: number, kb: number) {
  const doseRatio = 1 + antagonist / kb;
  return { doseRatio, pA2: -Math.log10(kb) };
}

export function logSpace(min: number, max: number, n: number): number[] {
  const a = Math.log10(min);
  const b = Math.log10(max);
  return Array.from({ length: n }, (_, i) => Math.pow(10, a + ((b - a) * i) / (n - 1)));
}

export interface CurveSeries {
  key: string;
  params: PharmacodynamicParameters;
}

/** Genera filas {c, logC, [serie]: efecto} para gráficos. */
export function doseResponseTable(series: CurveSeries[], cMin = 0.01, cMax = 10000, n = 121) {
  return logSpace(cMin, cMax, n).map((c) => {
    const row: Record<string, number> = { c, logC: Math.log10(c) };
    for (const s of series) row[s.key] = emaxEffect(c, s.params);
    return row;
  });
}

export const PD_LIMITATIONS = [
  'La ecuación Emax describe una relación de equilibrio; no incluye el retraso temporal entre concentración plasmática y efecto (histéresis).',
  'El modelo de antagonismo no competitivo es una simplificación didáctica; los mecanismos alostéricos reales son más complejos.',
  'La reserva de receptores y el modelo operacional de Black y Leff no se representan en esta versión.',
  'Todos los parámetros son ficticios y no equivalen a propiedades clínicas de medicamentos reales.',
];
