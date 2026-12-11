import { useState } from 'react';
import { ShoppingCart, Trash2, Receipt } from 'lucide-react';
import { Button, Card, Notice, SectionTitle, Stat, SelectField, Badge } from '@/components/ui';
import { PRODUCTS, PRODUCT_MAP } from '@/data/pharmacy/catalog';
import { stockSummary, grossMargin } from '@/engines/inventoryEngine';
import { usePharmacy } from '@/stores/pharmacyStore';
import { money, pct } from '@/lib/format';

const OTC = PRODUCTS.filter((p) => !p.requiresPrescription);

export function CashView() {
  const ph = usePharmacy();
  const [productId, setProductId] = useState(OTC[0]!.id);
  const [qty, setQty] = useState(1);
  const [cart, setCart] = useState<{ productId: string; qty: number }[]>([]);
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const state = { batches: ph.batches, movements: ph.movements };
  const revenue = ph.cash.reduce((s, c) => s + c.revenue, 0);
  const cost = ph.cash.reduce((s, c) => s + c.cost, 0);
  const gm = grossMargin(revenue, cost);
  const cartTotal = cart.reduce((s, c) => s + (PRODUCT_MAP.get(c.productId)?.price ?? 0) * c.qty, 0);

  const add = () => {
    const avail = stockSummary(state, productId, ph.simDate).available;
    const inCart = cart.filter((c) => c.productId === productId).reduce((s, c) => s + c.qty, 0);
    if (qty + inCart > avail) { setMsg({ tone: 'danger', text: `Existencias insuficientes: hay ${avail} unidades dispensables.` }); return; }
    setCart((c) => [...c, { productId, qty }]);
    setMsg(null);
  };
  const checkout = () => {
    const errors: string[] = [];
    for (const c of cart) {
      const r = ph.sell(c.productId, c.qty, { source: 'venta-libre' });
      if (!r.ok) errors.push(`${PRODUCT_MAP.get(c.productId)?.name}: ${r.error}`);
    }
    setMsg(errors.length ? { tone: 'danger', text: errors.join(' ') } : { tone: 'success', text: `Venta cobrada: ${money(cartTotal)} (lotes asignados automáticamente por FEFO).` });
    setCart([]);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <Card>
          <SectionTitle hint="Solo productos sin receta">Punto de venta</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-[1fr_120px_auto] sm:items-end">
            <SelectField label="Producto" value={productId} onChange={setProductId} options={OTC.map((p) => ({ value: p.id, label: `${p.name} · ${p.strength} — ${money(p.price)} (${stockSummary(state, p.id, ph.simDate).available} disp.)` }))} />
            <div><label htmlFor="cash-qty" className="label mb-1 block">Cantidad</label><input id="cash-qty" type="number" min={1} max={20} className="input" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} /></div>
            <Button onClick={add}><ShoppingCart className="h-4 w-4" /> Añadir</Button>
          </div>
          <p className="mt-2 text-xs text-slate-500">Los medicamentos con receta solo se dispensan dentro de un turno, tras revisar la receta.</p>
          {msg && <Notice tone={msg.tone} className="mt-3">{msg.text}</Notice>}
        </Card>
        <Card>
          <SectionTitle hint={`${ph.cash.length} operaciones`}><span className="flex items-center gap-2"><Receipt className="h-4 w-4" /> Registro de caja</span></SectionTitle>
          {ph.cash.length === 0 ? <p className="text-sm text-slate-500">Sin operaciones todavía.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead><tr className="text-left text-xs text-slate-500"><th className="py-1">Hora</th><th>Producto</th><th>Origen</th><th className="text-right">Cant.</th><th className="text-right">Ingreso</th><th className="text-right">Costo</th></tr></thead>
                <tbody>
                  {[...ph.cash].reverse().slice(0, 40).map((c) => (
                    <tr key={c.id} className="border-t border-slate-200/70 dark:border-white/10">
                      <td className="py-1.5 text-xs">{new Date(c.at).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })}</td>
                      <td>{PRODUCT_MAP.get(c.productId)?.name}</td>
                      <td><Badge tone={c.source === 'turno' ? 'brand' : 'slate'}>{c.source === 'turno' ? 'Receta (turno)' : 'Venta libre'}</Badge></td>
                      <td className="text-right tabular-nums">{c.quantity}</td><td className="text-right tabular-nums">{money(c.revenue)}</td><td className="text-right tabular-nums text-slate-500">{money(c.cost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
      <div className="space-y-4">
        <Card>
          <SectionTitle>Carrito</SectionTitle>
          {cart.length === 0 ? <p className="text-sm text-slate-500">Vacío.</p> : (
            <ul className="space-y-2">
              {cart.map((c, i) => { const p = PRODUCT_MAP.get(c.productId)!; return (
                <li key={i} className="flex items-center gap-2 text-sm"><span className="min-w-0 flex-1 truncate">{c.qty} × {p.name}</span><span className="tabular-nums">{money(p.price * c.qty)}</span><button type="button" aria-label={`Quitar ${p.name}`} onClick={() => setCart((x) => x.filter((_, j) => j !== i))} className="rounded p-1 hover:bg-slate-100 dark:hover:bg-white/10"><Trash2 className="h-4 w-4" /></button></li>
              ); })}
            </ul>
          )}
          <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 font-semibold dark:border-white/10"><span>Total</span><span className="tabular-nums">{money(cartTotal)}</span></div>
          <Button className="mt-3 w-full" variant="success" disabled={!cart.length} onClick={checkout}>Cobrar</Button>
        </Card>
        <Card>
          <SectionTitle>Resumen económico</SectionTitle>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Ingresos" value={money(revenue)} /><Stat label="Costo de ventas" value={money(cost)} />
            <Stat label="Margen bruto" value={money(gm.margin)} tone={gm.margin >= 0 ? 'good' : 'bad'} /><Stat label="Margen %" value={pct(gm.marginPct, 1)} hint="(Ingreso − costo) / ingreso" />
          </div>
          <p className="mt-2 text-xs text-slate-500">Todos los precios y costos son ficticios y no representan precios reales en Ecuador ni en otro país.</p>
        </Card>
      </div>
    </div>
  );
}
