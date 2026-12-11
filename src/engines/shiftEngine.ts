/**
 * shiftEngine — Generador determinista de turnos de la farmacia virtual.
 * Un turno es una secuencia reproducible (semilla) de eventos: recetas, consultas y tareas de inventario.
 */
import { RX_TEMPLATES, CONSULTATIONS } from '@/data/pharmacy/scenarios';
import { PRODUCTS, PRODUCT_MAP, expectedLocation } from '@/data/pharmacy/catalog';
import { createRng } from '@/lib/rng';
import { addDays } from '@/lib/format';
import type { StockBatch, StockLocation } from '@/types';
import { fefoBatches, type InventoryState } from './inventoryEngine';

export type ShiftEvent =
  | { kind: 'receta'; rxId: string }
  | { kind: 'consulta'; consultationId: string }
  | { kind: 'recepcion'; delivery: DeliveryLine[] }
  | { kind: 'caducidades' }
  | { kind: 'cadena-frio' };

export interface DeliveryLine {
  productId: string;
  lot: string;
  expiry: string;
  quantity: number;
  /** Acción correcta esperada. */
  expected: 'aceptar' | 'rechazar';
  expectedLocations: StockLocation[];
  reason: string;
}

export interface EventResult {
  index: number;
  points: number;
  max: number;
  notes: string[];
  ok: boolean;
}

export interface Shift {
  id: string;
  seed: number;
  date: string;
  events: ShiftEvent[];
  results: EventResult[];
  current: number;
  revenue: number;
  cost: number;
  sales: { productId: string; quantity: number; price: number; cost: number; batchId: string }[];
  finished: boolean;
}

export const EVENT_LABELS: Record<ShiftEvent['kind'], string> = {
  receta: 'Paciente con receta',
  consulta: 'Consulta en el mostrador',
  recepcion: 'Recepción de pedido',
  caducidades: 'Revisión de caducidades',
  'cadena-frio': 'Control de cadena de frío',
};

export function buildDelivery(seed: number, today: string): DeliveryLine[] {
  const rng = createRng(seed ^ 0x9e3779b9);
  const normal = rng.pick(PRODUCTS.filter((p) => p.storage === 'ambiente'));
  const cold = PRODUCTS.find((p) => p.storage === 'refrigeracion')!;
  const bad = rng.pick(PRODUCTS.filter((p) => p.storage === 'ambiente' && p.id !== normal.id));
  const lot = (p: string) => `${p.replace('p-', '').slice(0, 3).toUpperCase()}${rng.int(1000, 9999)}`;
  return rng.shuffle([
    { productId: normal.id, lot: lot(normal.id), expiry: addDays(today, rng.int(300, 700)), quantity: rng.int(6, 20), expected: 'aceptar', expectedLocations: expectedLocation(normal), reason: 'Producto conforme: lote y caducidad correctos.' },
    { productId: cold.id, lot: lot(cold.id), expiry: addDays(today, rng.int(200, 400)), quantity: rng.int(3, 8), expected: 'aceptar', expectedLocations: ['refrigerador'], reason: 'Producto de cadena de frío: debe ubicarse inmediatamente en el refrigerador.' },
    { productId: bad.id, lot: lot(bad.id), expiry: addDays(today, -rng.int(5, 60)), quantity: rng.int(4, 12), expected: 'rechazar', expectedLocations: [], reason: 'El lote llegó caducado: se rechaza y se documenta la no conformidad.' },
  ] satisfies DeliveryLine[]);
}

export function createShift(seed: number, today: string, length = 7): Shift {
  const rng = createRng(seed);
  const rxs = rng.shuffle(RX_TEMPLATES).slice(0, Math.max(3, length - 2));
  const consult = rng.pick(CONSULTATIONS);
  const invTask = rng.pick(['recepcion', 'caducidades', 'cadena-frio'] as const);
  const events: ShiftEvent[] = rxs.map((r) => ({ kind: 'receta', rxId: r.id }));
  events.splice(Math.min(2, events.length), 0, { kind: 'consulta', consultationId: consult.id });
  const inv: ShiftEvent = invTask === 'recepcion' ? { kind: 'recepcion', delivery: buildDelivery(seed, today) } : { kind: invTask };
  events.splice(Math.min(4, events.length), 0, inv);
  return { id: `turno-${seed}`, seed, date: today, events: events.slice(0, length), results: [], current: 0, revenue: 0, cost: 0, sales: [], finished: false };
}

export interface DispenseCheck {
  points: number;
  max: number;
  notes: string[];
}

/** Evalúa la selección de producto y lote en la dispensación. */
export function evaluateDispensing(inv: InventoryState, today: string, chosenProductId: string, acceptableProductIds: string[], chosenBatch: StockBatch | undefined): DispenseCheck {
  const notes: string[] = [];
  let points = 0;
  const max = 30;
  if (acceptableProductIds.includes(chosenProductId)) {
    points += 15;
    notes.push('Presentación correcta seleccionada.');
  } else {
    const p = PRODUCT_MAP.get(chosenProductId);
    notes.push(`Presentación incorrecta: se eligió ${p?.name ?? chosenProductId}.`);
  }
  if (chosenBatch) {
    const product = PRODUCT_MAP.get(chosenBatch.productId);
    const fefo = fefoBatches(inv, chosenBatch.productId, today);
    if (product?.storage === 'refrigeracion' && chosenBatch.location !== 'refrigerador') {
      notes.push(`El lote ${chosenBatch.lot} estaba fuera del refrigerador: posible rotura de cadena de frío. No debía dispensarse.`);
    } else if (fefo[0] && fefo[0].expiry === chosenBatch.expiry) {
      points += 15;
      notes.push(`Lote ${chosenBatch.lot} elegido según FEFO.`);
    } else {
      points += 5;
      notes.push(`El lote ${chosenBatch.lot} no era el primero en caducar (FEFO sugería ${fefo[0]?.lot ?? '—'}).`);
    }
  }
  return { points, max, notes };
}

export function shiftSummary(s: Shift) {
  const points = s.results.reduce((a, r) => a + r.points, 0);
  const max = s.results.reduce((a, r) => a + r.max, 0);
  const margin = s.revenue - s.cost;
  return { points, max, pct: max ? points / max : 0, margin, marginPct: s.revenue > 0 ? margin / s.revenue : 0, errors: s.results.filter((r) => !r.ok).length };
}
