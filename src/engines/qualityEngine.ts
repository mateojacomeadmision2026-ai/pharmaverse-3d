/**
 * qualityEngine — Liberación de lotes (ficticios) frente a especificaciones y gráficos de control.
 * Las especificaciones son didácticas: no reproducen ninguna monografía oficial.
 */
import { createRng } from '@/lib/rng';

export interface Spec { id: string; label: string; unit: string; min?: number; max?: number; kind?: 'numeric' | 'pass-fail' }
export interface BatchRecord {
  id: string;
  product: string;
  results: Record<string, number | boolean>;
  /** Información adicional del registro de lote (desviaciones, etc.). */
  notes: string[];
  /** Decisión correcta esperada. */
  expected: 'liberar' | 'rechazar' | 'investigar';
  explanation: string;
}

export const SPECS: Spec[] = [
  { id: 'valoracion', label: 'Valoración (contenido)', unit: '% del declarado', min: 95, max: 105 },
  { id: 'disolucion', label: 'Disolución a 30 min', unit: '% disuelto', min: 80 },
  { id: 'uniformidad', label: 'Uniformidad de contenido (VA)', unit: 'valor de aceptación', max: 15 },
  { id: 'humedad', label: 'Humedad', unit: '%', max: 5 },
  { id: 'microbiologia', label: 'Recuento microbiano dentro de límites', unit: '', kind: 'pass-fail' },
  { id: 'aspecto', label: 'Aspecto conforme', unit: '', kind: 'pass-fail' },
];

export function checkSpec(spec: Spec, value: number | boolean): boolean {
  if (spec.kind === 'pass-fail') return value === true;
  const v = value as number;
  return (spec.min === undefined || v >= spec.min) && (spec.max === undefined || v <= spec.max);
}

export function evaluateBatch(b: BatchRecord): { failures: Spec[]; allPass: boolean; hasDeviation: boolean; suggested: BatchRecord['expected'] } {
  const failures = SPECS.filter((s) => b.results[s.id] !== undefined && !checkSpec(s, b.results[s.id]!));
  const hasDeviation = b.notes.some((n) => /desviaci[oó]n|fuera de rango|no documentad|abierta/i.test(n));
  const suggested = failures.length ? (failures.some((f) => f.id === 'valoracion' || f.id === 'microbiologia') ? 'rechazar' : 'investigar') : hasDeviation ? 'investigar' : 'liberar';
  return { failures, allPass: failures.length === 0, hasDeviation, suggested };
}

export const BATCHES: BatchRecord[] = [
  { id: 'L-2601', product: 'Comprimidos ficticios A 500 mg', results: { valoracion: 99.6, disolucion: 92, uniformidad: 6.1, humedad: 2.8, microbiologia: true, aspecto: true }, notes: ['Registro de lote completo y revisado.'], expected: 'liberar', explanation: 'Todos los resultados cumplen especificaciones y no hay desviaciones abiertas.' },
  { id: 'L-2602', product: 'Comprimidos ficticios A 500 mg', results: { valoracion: 93.1, disolucion: 88, uniformidad: 7.4, humedad: 3.0, microbiologia: true, aspecto: true }, notes: ['Registro de lote completo.'], expected: 'rechazar', explanation: 'La valoración (93,1 %) está fuera de especificación (95–105 %). Tras confirmar el resultado (investigación de OOS), el lote no puede liberarse.' },
  { id: 'L-2603', product: 'Comprimidos ficticios B 20 mg', results: { valoracion: 100.8, disolucion: 74, uniformidad: 8.0, humedad: 3.4, microbiologia: true, aspecto: true }, notes: ['Cambio de proveedor de excipiente aprobado.'], expected: 'investigar', explanation: 'La disolución (74 %) no cumple Q ≥ 80 %. Corresponde abrir una investigación (posibles etapas adicionales del ensayo, causa raíz, relación con el cambio de proveedor) antes de decidir.' },
  { id: 'L-2604', product: 'Comprimidos ficticios B 20 mg', results: { valoracion: 101.2, disolucion: 90, uniformidad: 5.2, humedad: 2.1, microbiologia: true, aspecto: true }, notes: ['Desviación abierta: excursión de temperatura en la sala de granulación, no documentada su evaluación.'], expected: 'investigar', explanation: 'Aunque los resultados analíticos cumplen, existe una desviación abierta sin cerrar. No se libera hasta evaluar su impacto.' },
  { id: 'L-2605', product: 'Suspensión oral ficticia C', results: { valoracion: 98.9, humedad: 0, uniformidad: 4.0, disolucion: 85, microbiologia: false, aspecto: true }, notes: ['Registro de lote completo.'], expected: 'rechazar', explanation: 'El recuento microbiano supera los límites: riesgo directo para el paciente. Rechazo.' },
  { id: 'L-2606', product: 'Cápsulas ficticias D 250 mg', results: { valoracion: 97.4, disolucion: 86, uniformidad: 16.8, humedad: 4.1, microbiologia: true, aspecto: true }, notes: ['Registro de lote completo.'], expected: 'investigar', explanation: 'El valor de aceptación de uniformidad (16,8) supera 15 en la primera etapa: se investiga (y, en farmacopeas, puede requerirse una segunda etapa de ensayo) antes de decidir.' },
];

/** Datos simulados para un gráfico de control (individuos) con semilla. */
export function controlChartData(seed: number, n = 30, mean = 100, sd = 1.2, shiftAt?: number, shift = 0) {
  const rng = createRng(seed);
  const gauss = () => { let u = 0, v = 0; while (u === 0) u = rng.next(); while (v === 0) v = rng.next(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const points = Array.from({ length: n }, (_, i) => ({ i: i + 1, y: mean + sd * gauss() + (shiftAt !== undefined && i >= shiftAt ? shift : 0) }));
  return { points, center: mean, ucl: mean + 3 * sd, lcl: mean - 3 * sd };
}

/** Regla 1 de Western Electric (punto fuera de ±3σ) y regla de 8 puntos consecutivos a un lado de la media. */
export function controlViolations(points: { i: number; y: number }[], center: number, ucl: number, lcl: number) {
  const out: { i: number; rule: string }[] = [];
  points.forEach((p) => { if (p.y > ucl || p.y < lcl) out.push({ i: p.i, rule: 'Punto fuera de los límites ±3σ' }); });
  let run = 0, side = 0;
  points.forEach((p) => {
    const s = p.y > center ? 1 : p.y < center ? -1 : 0;
    if (s !== 0 && s === side) run += 1; else { run = s === 0 ? 0 : 1; side = s; }
    if (run === 8) out.push({ i: p.i, rule: '8 puntos consecutivos al mismo lado de la media' });
  });
  return out;
}

/** Retirada de mercado: lote afectado y registros de distribución ficticios. */
export interface DistributionRecord { id: string; customer: string; lot: string; quantity: number; date: string }
export function recallScenario(seed: number) {
  const rng = createRng(seed);
  const lots = ['L-2601', 'L-2602', 'L-2603', 'L-2604'];
  const affected = rng.pick(lots);
  const customers = ['Farmacia Central (ficticia)', 'Farmacia del Valle (ficticia)', 'Hospital San Rafael (ficticio)', 'Botica La Merced (ficticia)', 'Distribuidora Andina (ficticia)', 'Clínica Norte (ficticia)', 'Farmacia Puerto (ficticia)'];
  const records: DistributionRecord[] = customers.flatMap((c, i) => {
    const n = 1 + rng.int(0, 1);
    return Array.from({ length: n }, (_, k) => ({ id: `D-${i}${k}`, customer: c, lot: rng.pick(lots), quantity: rng.int(10, 120), date: `2026-0${rng.int(1, 9)}-1${rng.int(0, 9)}` }));
  });
  if (!records.some((r) => r.lot === affected)) records[0]!.lot = affected;
  return { affected, records };
}
