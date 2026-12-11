/**
 * inventoryEngine — Gestión de inventario ficticio con lotes, caducidad y FEFO
 * (First Expired, First Out: primero en caducar, primero en salir).
 * Funciones puras: reciben un estado y devuelven un estado nuevo + resultado.
 */
import type { InventoryMovement, MovementType, PharmacyProduct, StockBatch, StockLocation } from '@/types';
import { daysBetween } from '@/lib/format';

export interface InventoryState {
  batches: StockBatch[];
  movements: InventoryMovement[];
}

export const NEAR_EXPIRY_DAYS = 90;

export function isExpired(batch: Pick<StockBatch, 'expiry'>, today: string): boolean {
  return daysBetween(today, batch.expiry) < 0;
}

export function daysToExpiry(batch: Pick<StockBatch, 'expiry'>, today: string): number {
  return daysBetween(today, batch.expiry);
}

export function isDispensable(b: StockBatch, today: string): boolean {
  return b.quantity > 0 && !b.quarantined && b.location !== 'cuarentena' && !isExpired(b, today);
}

/** Lotes disponibles ordenados por FEFO (caducidad ascendente; empate → recepción más antigua). */
export function fefoBatches(state: InventoryState, productId: string, today: string): StockBatch[] {
  return state.batches
    .filter((b) => b.productId === productId && isDispensable(b, today))
    .sort((a, b) => a.expiry.localeCompare(b.expiry) || a.receivedAt.localeCompare(b.receivedAt) || a.lot.localeCompare(b.lot));
}

export interface Allocation {
  batchId: string;
  lot: string;
  quantity: number;
  expiry: string;
}

export function fefoPlan(state: InventoryState, productId: string, quantity: number, today: string): { allocations: Allocation[]; shortfall: number } {
  let remaining = quantity;
  const allocations: Allocation[] = [];
  for (const b of fefoBatches(state, productId, today)) {
    if (remaining <= 0) break;
    const take = Math.min(b.quantity, remaining);
    allocations.push({ batchId: b.id, lot: b.lot, quantity: take, expiry: b.expiry });
    remaining -= take;
  }
  return { allocations, shortfall: Math.max(0, remaining) };
}

function nextMovementId(state: InventoryState): string {
  return `mv-${String(state.movements.length + 1).padStart(5, '0')}`;
}

function withMovement(state: InventoryState, m: Omit<InventoryMovement, 'id'>): InventoryState {
  return { ...state, movements: [...state.movements, { ...m, id: nextMovementId(state) }] };
}

export interface DispenseResult {
  ok: boolean;
  state: InventoryState;
  allocations: Allocation[];
  /** true si el lote elegido coincide con el primero según FEFO. */
  fefoCompliant: boolean;
  error?: string;
}

/**
 * Dispensa/vende `quantity` unidades. Si se indica `batchId`, se descuenta de ese lote
 * (y se evalúa si respetó FEFO); si no, se asigna automáticamente por FEFO.
 */
export function dispense(
  state: InventoryState,
  productId: string,
  quantity: number,
  today: string,
  opts: { batchId?: string; type?: Extract<MovementType, 'dispensacion' | 'venta'>; note?: string; at?: string } = {},
): DispenseResult {
  if (!Number.isInteger(quantity) || quantity <= 0) return { ok: false, state, allocations: [], fefoCompliant: false, error: 'La cantidad debe ser un entero positivo.' };
  const type = opts.type ?? 'dispensacion';
  const at = opts.at ?? today;
  const fefo = fefoBatches(state, productId, today);
  if (opts.batchId) {
    const batch = state.batches.find((b) => b.id === opts.batchId);
    if (!batch || batch.productId !== productId) return { ok: false, state, allocations: [], fefoCompliant: false, error: 'El lote seleccionado no corresponde al producto.' };
    if (isExpired(batch, today)) return { ok: false, state, allocations: [], fefoCompliant: false, error: `El lote ${batch.lot} está caducado: no puede dispensarse.` };
    if (batch.quarantined || batch.location === 'cuarentena') return { ok: false, state, allocations: [], fefoCompliant: false, error: `El lote ${batch.lot} está en cuarentena.` };
    if (batch.quantity < quantity) return { ok: false, state, allocations: [], fefoCompliant: false, error: `Existencias insuficientes en el lote ${batch.lot} (${batch.quantity}).` };
    const fefoCompliant = fefo[0]?.id === batch.id || fefo[0]?.expiry === batch.expiry;
    let next: InventoryState = { ...state, batches: state.batches.map((b) => (b.id === batch.id ? { ...b, quantity: b.quantity - quantity } : b)) };
    next = withMovement(next, { at, type, productId, batchId: batch.id, quantity: -quantity, from: batch.location, note: opts.note });
    return { ok: true, state: next, allocations: [{ batchId: batch.id, lot: batch.lot, quantity, expiry: batch.expiry }], fefoCompliant };
  }
  const plan = fefoPlan(state, productId, quantity, today);
  if (plan.shortfall > 0) return { ok: false, state, allocations: [], fefoCompliant: true, error: `Existencias insuficientes: faltan ${plan.shortfall} unidades.` };
  let next = state;
  for (const a of plan.allocations) {
    const batch = next.batches.find((b) => b.id === a.batchId)!;
    next = { ...next, batches: next.batches.map((b) => (b.id === a.batchId ? { ...b, quantity: b.quantity - a.quantity } : b)) };
    next = withMovement(next, { at, type, productId, batchId: a.batchId, quantity: -a.quantity, from: batch.location, note: opts.note });
  }
  return { ok: true, state: next, allocations: plan.allocations, fefoCompliant: true };
}

export interface ReceiveInput {
  productId: string;
  lot: string;
  expiry: string;
  quantity: number;
  location: StockLocation;
}

export interface ReceiveResult {
  ok: boolean;
  state: InventoryState;
  batchId?: string;
  error?: string;
  warnings: string[];
}

export function receive(state: InventoryState, input: ReceiveInput, today: string, product?: PharmacyProduct): ReceiveResult {
  const warnings: string[] = [];
  if (!input.lot.trim()) return { ok: false, state, error: 'Debe registrarse el número de lote.', warnings };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.expiry)) return { ok: false, state, error: 'Fecha de caducidad inválida (formato AAAA-MM-DD).', warnings };
  if (!Number.isInteger(input.quantity) || input.quantity <= 0) return { ok: false, state, error: 'La cantidad recibida debe ser un entero positivo.', warnings };
  if (isExpired(input, today)) return { ok: false, state, error: 'No se recibe mercancía caducada: debe rechazarse y documentarse.', warnings };
  const days = daysBetween(today, input.expiry);
  if (days <= NEAR_EXPIRY_DAYS) warnings.push(`Caducidad próxima (${days} días): valore la aceptación según la política ficticia de la farmacia.`);
  if (product?.storage === 'refrigeracion' && input.location !== 'refrigerador') warnings.push('Producto de cadena de frío: debe ubicarse en el refrigerador.');
  if (product && product.storage !== 'refrigeracion' && input.location === 'refrigerador') warnings.push('Este producto no requiere refrigeración.');
  const lot = input.lot.trim().toUpperCase();
  const id = `b-${input.productId}-${lot}`;
  const existing = state.batches.find((b) => b.id === id);
  let next: InventoryState;
  if (existing) {
    if (existing.expiry !== input.expiry) return { ok: false, state, error: `El lote ${lot} ya existe con otra caducidad (${existing.expiry}). Verifique el documento de entrega.`, warnings };
    next = { ...state, batches: state.batches.map((b) => (b.id === id ? { ...b, quantity: b.quantity + input.quantity } : b)) };
  } else {
    next = { ...state, batches: [...state.batches, { id, productId: input.productId, lot, expiry: input.expiry, quantity: input.quantity, location: input.location, receivedAt: today }] };
  }
  next = withMovement(next, { at: today, type: 'recepcion', productId: input.productId, batchId: id, quantity: input.quantity, to: input.location });
  return { ok: true, state: next, batchId: id, warnings };
}

export function moveBatch(state: InventoryState, batchId: string, to: StockLocation, today: string): { ok: boolean; state: InventoryState; error?: string } {
  const batch = state.batches.find((b) => b.id === batchId);
  if (!batch) return { ok: false, state, error: 'Lote no encontrado.' };
  if (batch.location === to) return { ok: false, state, error: 'El lote ya está en esa ubicación.' };
  let next: InventoryState = { ...state, batches: state.batches.map((b) => (b.id === batchId ? { ...b, location: to, quarantined: to === 'cuarentena' ? true : b.quarantined } : b)) };
  next = withMovement(next, { at: today, type: to === 'cuarentena' ? 'cuarentena' : 'traslado', productId: batch.productId, batchId, quantity: batch.quantity, from: batch.location, to });
  return { ok: true, state: next };
}

/** Separa (cuarentena) todos los lotes caducados con existencias. */
export function quarantineExpired(state: InventoryState, today: string): { state: InventoryState; moved: StockBatch[] } {
  const targets = state.batches.filter((b) => b.quantity > 0 && isExpired(b, today) && b.location !== 'cuarentena');
  let next = state;
  for (const b of targets) next = moveBatch(next, b.id, 'cuarentena', today).state;
  return { state: next, moved: targets };
}

export function adjust(state: InventoryState, batchId: string, newQuantity: number, today: string, note: string): { ok: boolean; state: InventoryState; error?: string } {
  const batch = state.batches.find((b) => b.id === batchId);
  if (!batch) return { ok: false, state, error: 'Lote no encontrado.' };
  if (!Number.isInteger(newQuantity) || newQuantity < 0) return { ok: false, state, error: 'La cantidad debe ser un entero ≥ 0.' };
  if (!note.trim()) return { ok: false, state, error: 'Todo ajuste requiere un motivo documentado.' };
  const delta = newQuantity - batch.quantity;
  let next: InventoryState = { ...state, batches: state.batches.map((b) => (b.id === batchId ? { ...b, quantity: newQuantity } : b)) };
  next = withMovement(next, { at: today, type: 'ajuste', productId: batch.productId, batchId, quantity: delta, note });
  return { ok: true, state: next };
}

export interface StockSummary {
  productId: string;
  available: number;
  expired: number;
  quarantined: number;
  nearExpiry: number;
  nextExpiry?: string;
}

export function stockSummary(state: InventoryState, productId: string, today: string): StockSummary {
  let available = 0, expired = 0, quarantined = 0, nearExpiry = 0;
  let nextExpiry: string | undefined;
  for (const b of state.batches) {
    if (b.productId !== productId || b.quantity <= 0) continue;
    if (b.quarantined || b.location === 'cuarentena') quarantined += b.quantity;
    else if (isExpired(b, today)) expired += b.quantity;
    else {
      available += b.quantity;
      if (daysToExpiry(b, today) <= NEAR_EXPIRY_DAYS) nearExpiry += b.quantity;
      if (!nextExpiry || b.expiry < nextExpiry) nextExpiry = b.expiry;
    }
  }
  return { productId, available, expired, quarantined, nearExpiry, nextExpiry };
}

export interface InventoryReport {
  totalUnits: number;
  valuationAtCost: number;
  valuationAtPrice: number;
  expiredBatches: StockBatch[];
  nearExpiryBatches: StockBatch[];
  lowStock: { product: PharmacyProduct; available: number }[];
  misplacedColdChain: StockBatch[];
}

export function inventoryReport(state: InventoryState, products: PharmacyProduct[], today: string, lowThreshold = 10): InventoryReport {
  const byId = new Map(products.map((p) => [p.id, p]));
  let totalUnits = 0, valuationAtCost = 0, valuationAtPrice = 0;
  for (const b of state.batches) {
    const p = byId.get(b.productId);
    if (!p || b.quantity <= 0) continue;
    if (isDispensable(b, today)) {
      totalUnits += b.quantity;
      valuationAtCost += b.quantity * p.cost;
      valuationAtPrice += b.quantity * p.price;
    }
  }
  const active = state.batches.filter((b) => b.quantity > 0);
  return {
    totalUnits,
    valuationAtCost,
    valuationAtPrice,
    expiredBatches: active.filter((b) => isExpired(b, today) && b.location !== 'cuarentena'),
    nearExpiryBatches: active.filter((b) => !isExpired(b, today) && daysToExpiry(b, today) <= NEAR_EXPIRY_DAYS && b.location !== 'cuarentena'),
    lowStock: products.map((p) => ({ product: p, available: stockSummary(state, p.id, today).available })).filter((x) => x.available < lowThreshold),
    misplacedColdChain: active.filter((b) => byId.get(b.productId)?.storage === 'refrigeracion' && b.location !== 'refrigerador' && b.location !== 'cuarentena'),
  };
}

export function grossMargin(revenue: number, cost: number): { margin: number; marginPct: number } {
  const margin = revenue - cost;
  return { margin, marginPct: revenue > 0 ? margin / revenue : 0 };
}
