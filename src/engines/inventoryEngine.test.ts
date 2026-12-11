import { describe, it, expect } from 'vitest';
import { dispense, fefoBatches, fefoPlan, receive, quarantineExpired, adjust, moveBatch, isExpired, stockSummary, inventoryReport, grossMargin, type InventoryState } from './inventoryEngine';
import { PRODUCTS, seedBatches } from '@/data/pharmacy/catalog';

const today = '2026-06-01';
const base: InventoryState = {
  batches: [
    { id: 'b1', productId: 'p', lot: 'L1', expiry: '2026-12-01', quantity: 5, location: 'estanteria', receivedAt: '2026-01-01' },
    { id: 'b2', productId: 'p', lot: 'L2', expiry: '2026-07-01', quantity: 3, location: 'estanteria', receivedAt: '2026-02-01' },
    { id: 'b3', productId: 'p', lot: 'L3', expiry: '2026-05-01', quantity: 9, location: 'estanteria', receivedAt: '2025-12-01' },
    { id: 'b4', productId: 'p', lot: 'L4', expiry: '2026-06-15', quantity: 4, location: 'cuarentena', receivedAt: '2026-01-01', quarantined: true },
  ],
  movements: [],
};

describe('inventoryEngine — FEFO', () => {
  it('ordena por caducidad y excluye caducados y cuarentena', () => {
    expect(fefoBatches(base, 'p', today).map((b) => b.id)).toEqual(['b2', 'b1']);
  });
  it('planifica una salida que abarca varios lotes', () => {
    const plan = fefoPlan(base, 'p', 6, today);
    expect(plan.allocations).toEqual([
      { batchId: 'b2', lot: 'L2', quantity: 3, expiry: '2026-07-01' },
      { batchId: 'b1', lot: 'L1', quantity: 3, expiry: '2026-12-01' },
    ]);
    expect(plan.shortfall).toBe(0);
    expect(fefoPlan(base, 'p', 20, today).shortfall).toBe(12);
  });
  it('dispensa automáticamente por FEFO y registra movimientos', () => {
    const r = dispense(base, 'p', 4, today);
    expect(r.ok).toBe(true);
    expect(r.state.batches.find((b) => b.id === 'b2')!.quantity).toBe(0);
    expect(r.state.batches.find((b) => b.id === 'b1')!.quantity).toBe(4);
    expect(r.state.movements).toHaveLength(2);
    expect(r.state.movements.every((m) => m.quantity < 0)).toBe(true);
    // inmutabilidad
    expect(base.batches.find((b) => b.id === 'b2')!.quantity).toBe(3);
  });
  it('detecta incumplimiento de FEFO al elegir un lote manualmente', () => {
    const r = dispense(base, 'p', 1, today, { batchId: 'b1' });
    expect(r.ok).toBe(true);
    expect(r.fefoCompliant).toBe(false);
    expect(dispense(base, 'p', 1, today, { batchId: 'b2' }).fefoCompliant).toBe(true);
  });
  it('rechaza dispensar desde lote caducado, en cuarentena o sin existencias suficientes', () => {
    expect(dispense(base, 'p', 1, today, { batchId: 'b3' }).ok).toBe(false);
    expect(dispense(base, 'p', 1, today, { batchId: 'b4' }).ok).toBe(false);
    expect(dispense(base, 'p', 100, today).ok).toBe(false);
    expect(dispense(base, 'p', 0, today).ok).toBe(false);
  });
});

describe('inventoryEngine — recepción y control', () => {
  it('rechaza mercancía caducada y valida campos', () => {
    expect(receive(base, { productId: 'p', lot: 'X', expiry: '2026-01-01', quantity: 2, location: 'almacen' }, today).ok).toBe(false);
    expect(receive(base, { productId: 'p', lot: ' ', expiry: '2027-01-01', quantity: 2, location: 'almacen' }, today).ok).toBe(false);
    expect(receive(base, { productId: 'p', lot: 'X', expiry: '2027-01-01', quantity: 1.5, location: 'almacen' }, today).ok).toBe(false);
  });
  it('avisa de cadena de frío y caducidad próxima', () => {
    const r = receive(base, { productId: 'p', lot: 'x9', expiry: '2026-07-01', quantity: 2, location: 'estanteria' }, today, { id: 'p', storage: 'refrigeracion' } as never);
    expect(r.ok).toBe(true);
    expect(r.warnings.length).toBe(2);
    expect(r.state.batches.at(-1)!.lot).toBe('X9');
  });
  it('fusiona un lote existente solo si coincide la caducidad', () => {
    const r1 = receive(base, { productId: 'p', lot: 'N1', expiry: '2027-01-01', quantity: 2, location: 'almacen' }, today);
    const r2 = receive(r1.state, { productId: 'p', lot: 'n1', expiry: '2027-01-01', quantity: 3, location: 'almacen' }, today);
    expect(r2.state.batches.find((b) => b.lot === 'N1')!.quantity).toBe(5);
    expect(receive(r1.state, { productId: 'p', lot: 'N1', expiry: '2028-01-01', quantity: 3, location: 'almacen' }, today).ok).toBe(false);
  });
  it('separa caducados en cuarentena', () => {
    const r = quarantineExpired(base, today);
    expect(r.moved.map((b) => b.id)).toEqual(['b3']);
    expect(r.state.batches.find((b) => b.id === 'b3')!.location).toBe('cuarentena');
    expect(isExpired(r.state.batches.find((b) => b.id === 'b3')!, today)).toBe(true);
  });
  it('los ajustes exigen motivo y los traslados se registran', () => {
    expect(adjust(base, 'b1', 2, today, '').ok).toBe(false);
    const a = adjust(base, 'b1', 2, today, 'Conteo físico');
    expect(a.state.movements[0]!.quantity).toBe(-3);
    expect(moveBatch(base, 'b1', 'estanteria', today).ok).toBe(false);
    expect(moveBatch(base, 'b1', 'almacen', today).state.movements[0]!.type).toBe('traslado');
  });
  it('resumen y reporte', () => {
    const s = stockSummary(base, 'p', today);
    expect(s.available).toBe(8);
    const rep = inventoryReport({ batches: seedBatches(today), movements: [] }, PRODUCTS, today);
    expect(rep.expiredBatches.length).toBeGreaterThan(0);
    expect(rep.misplacedColdChain.length).toBeGreaterThan(0);
    expect(grossMargin(100, 60)).toEqual({ margin: 40, marginPct: 0.4 });
    expect(grossMargin(0, 0).marginPct).toBe(0);
  });
  it('la siembra es determinista', () => {
    expect(seedBatches(today, 7)).toEqual(seedBatches(today, 7));
  });
});
