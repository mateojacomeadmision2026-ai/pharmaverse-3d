import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { InventoryMovement, StockBatch, StockLocation } from '@/types';
import { idbStorage } from '@/lib/persistence/idb';
import { seedBatches, PRODUCT_MAP } from '@/data/pharmacy/catalog';
import * as inv from '@/engines/inventoryEngine';
import { createShift, type EventResult, type Shift } from '@/engines/shiftEngine';
import { todayIso } from '@/lib/format';

export interface CashEntry {
  id: string;
  at: string;
  productId: string;
  quantity: number;
  revenue: number;
  cost: number;
  source: 'turno' | 'venta-libre';
}

export interface PharmacyState {
  simDate: string;
  batches: StockBatch[];
  movements: InventoryMovement[];
  cash: CashEntry[];
  shift: Shift | null;
  lastMessage: string | null;
  initialized: boolean;
  ensureInit: () => void;
  resetPharmacy: () => void;
  receive: (input: inv.ReceiveInput) => inv.ReceiveResult;
  move: (batchId: string, to: StockLocation) => { ok: boolean; error?: string };
  quarantineExpired: () => StockBatch[];
  adjust: (batchId: string, qty: number, note: string) => { ok: boolean; error?: string };
  sell: (productId: string, quantity: number, opts?: { batchId?: string; source?: CashEntry['source'] }) => inv.DispenseResult;
  startShift: (seed?: number) => void;
  recordEventResult: (r: EventResult) => void;
  nextEvent: () => void;
  finishShift: () => void;
  abandonShift: () => void;
}

const freshInventory = (today: string) => ({ simDate: today, batches: seedBatches(today), movements: [] as InventoryMovement[], cash: [] as CashEntry[], shift: null, lastMessage: null, initialized: true });

export const usePharmacy = create<PharmacyState>()(
  persist(
    (set, get) => ({
      simDate: todayIso(),
      batches: [],
      movements: [],
      cash: [],
      shift: null,
      lastMessage: null,
      initialized: false,
      ensureInit: () => {
        if (!get().initialized) set(freshInventory(todayIso()));
      },
      resetPharmacy: () => set(freshInventory(todayIso())),
      receive: (input) => {
        const s = get();
        const r = inv.receive({ batches: s.batches, movements: s.movements }, input, s.simDate, PRODUCT_MAP.get(input.productId));
        if (r.ok) set({ batches: r.state.batches, movements: r.state.movements });
        return r;
      },
      move: (batchId, to) => {
        const s = get();
        const r = inv.moveBatch({ batches: s.batches, movements: s.movements }, batchId, to, s.simDate);
        if (r.ok) set({ batches: r.state.batches, movements: r.state.movements });
        return { ok: r.ok, error: r.error };
      },
      quarantineExpired: () => {
        const s = get();
        const r = inv.quarantineExpired({ batches: s.batches, movements: s.movements }, s.simDate);
        set({ batches: r.state.batches, movements: r.state.movements });
        return r.moved;
      },
      adjust: (batchId, qty, note) => {
        const s = get();
        const r = inv.adjust({ batches: s.batches, movements: s.movements }, batchId, qty, s.simDate, note);
        if (r.ok) set({ batches: r.state.batches, movements: r.state.movements });
        return { ok: r.ok, error: r.error };
      },
      sell: (productId, quantity, opts = {}) => {
        const s = get();
        const product = PRODUCT_MAP.get(productId);
        const source = opts.source ?? 'venta-libre';
        const r = inv.dispense({ batches: s.batches, movements: s.movements }, productId, quantity, s.simDate, { batchId: opts.batchId, type: source === 'turno' ? 'dispensacion' : 'venta', note: source });
        if (r.ok && product) {
          const entry: CashEntry = { id: `cx-${s.cash.length + 1}`, at: new Date().toISOString(), productId, quantity, revenue: product.price * quantity, cost: product.cost * quantity, source };
          const shift = s.shift && source === 'turno'
            ? { ...s.shift, revenue: s.shift.revenue + entry.revenue, cost: s.shift.cost + entry.cost, sales: [...s.shift.sales, { productId, quantity, price: product.price, cost: product.cost, batchId: r.allocations[0]?.batchId ?? '' }] }
            : s.shift;
          set({ batches: r.state.batches, movements: r.state.movements, cash: [...s.cash, entry], shift });
        }
        return r;
      },
      startShift: (seed) => {
        const s = get();
        s.ensureInit();
        set({ shift: createShift(seed ?? Math.floor(Math.random() * 1e9), get().simDate) });
      },
      recordEventResult: (r) => set((s) => (s.shift ? { shift: { ...s.shift, results: [...s.shift.results.filter((x) => x.index !== r.index), r] } } : {})),
      nextEvent: () => set((s) => {
        if (!s.shift) return {};
        const current = s.shift.current + 1;
        return { shift: { ...s.shift, current, finished: current >= s.shift.events.length } };
      }),
      finishShift: () => set((s) => (s.shift ? { shift: { ...s.shift, finished: true, current: s.shift.events.length } } : {})),
      abandonShift: () => set({ shift: null }),
    }),
    {
      name: 'pv3d-pharmacy', version: 1, storage: createJSONStorage(() => idbStorage),
      partialize: (s) => ({ simDate: s.simDate, batches: s.batches, movements: s.movements, cash: s.cash, shift: s.shift, initialized: s.initialized }),
    },
  ),
);
