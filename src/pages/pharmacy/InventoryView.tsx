import { useMemo, useState } from 'react';
import { PackagePlus, ShieldAlert, Search, History, ChevronDown, Snowflake } from 'lucide-react';
import { Button, Card, Badge, Notice, SectionTitle, Stat, Field, SelectField, Modal } from '@/components/ui';
import { PRODUCTS, PRODUCT_MAP, LOCATION_LABELS, STORAGE_LABELS } from '@/data/pharmacy/catalog';
import { MONOGRAPH_MAP } from '@/data/drugs/monographs';
import { stockSummary, inventoryReport, isExpired, daysToExpiry, NEAR_EXPIRY_DAYS, fefoBatches } from '@/engines/inventoryEngine';
import { usePharmacy } from '@/stores/pharmacyStore';
import type { StockLocation } from '@/types';
import { addDays, dateEs, money } from '@/lib/format';
import { normalize } from '@/lib/text';
import { cn } from '@/lib/cn';

const LOCS = Object.keys(LOCATION_LABELS) as StockLocation[];

function ReceiveForm({ onClose }: { onClose: () => void }) {
  const ph = usePharmacy();
  const [productId, setProductId] = useState(PRODUCTS[0]!.id);
  const [lot, setLot] = useState('');
  const [expiry, setExpiry] = useState(addDays(ph.simDate, 365));
  const [qty, setQty] = useState('10');
  const [loc, setLoc] = useState<StockLocation>('estanteria');
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string; warnings: string[] } | null>(null);
  const submit = () => {
    const r = ph.receive({ productId, lot, expiry, quantity: Number(qty), location: loc });
    setMsg(r.ok ? { tone: 'success', text: `Lote ${lot.toUpperCase()} registrado.`, warnings: r.warnings } : { tone: 'danger', text: r.error ?? 'Error', warnings: [] });
    if (r.ok) setLot('');
  };
  const product = PRODUCT_MAP.get(productId)!;
  return (
    <div className="space-y-3">
      <SelectField label="Producto" value={productId} onChange={setProductId} options={PRODUCTS.map((p) => ({ value: p.id, label: `${p.name} · ${p.strength}` }))} hint={`Conservación: ${STORAGE_LABELS[product.storage]}`} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Número de lote" value={lot} onChange={(e) => setLot(e.target.value)} maxLength={20} />
        <Field label="Fecha de caducidad" type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} />
        <Field label="Cantidad (envases)" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ''))} />
        <SelectField label="Ubicación" value={loc} onChange={(v) => setLoc(v as StockLocation)} options={LOCS.filter((l) => l !== 'cuarentena').map((l) => ({ value: l, label: LOCATION_LABELS[l] }))} />
      </div>
      {msg && <Notice tone={msg.tone}>{msg.text}{msg.warnings.map((w) => <span key={w} className="block">⚠ {w}</span>)}</Notice>}
      <div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cerrar</Button><Button onClick={submit}>Registrar recepción</Button></div>
    </div>
  );
}

export function InventoryView({ locationFilter, setLocationFilter }: { locationFilter: StockLocation | ''; setLocationFilter: (l: StockLocation | '') => void }) {
  const ph = usePharmacy();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [receiving, setReceiving] = useState(false);
  const [adjusting, setAdjusting] = useState<{ batchId: string; qty: string; note: string; error?: string } | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const state = { batches: ph.batches, movements: ph.movements };
  const rep = inventoryReport(state, PRODUCTS, ph.simDate);

  const products = useMemo(() => {
    const nq = normalize(q);
    return PRODUCTS.filter((p) => (!nq || normalize(`${p.name} ${MONOGRAPH_MAP.get(p.drugId)?.dci} ${p.strength}`).includes(nq)) && (!locationFilter || ph.batches.some((b) => b.productId === p.id && b.location === locationFilter && b.quantity > 0)));
  }, [q, locationFilter, ph.batches]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Unidades en existencia" value={rep.totalUnits} />
        <Stat label="Valor a costo (ficticio)" value={money(rep.valuationAtCost)} />
        <Stat label="Lotes caducados" value={rep.expiredBatches.length} tone={rep.expiredBatches.length ? 'bad' : 'good'} />
        <Stat label="Cadena de frío mal ubicada" value={rep.misplacedColdChain.length} tone={rep.misplacedColdChain.length ? 'warn' : 'good'} />
        <Stat label={`Caducan en ≤ ${NEAR_EXPIRY_DAYS} días`} value={rep.nearExpiryBatches.length} tone={rep.nearExpiryBatches.length ? 'warn' : undefined} />
        <Stat label="Productos con stock bajo" value={rep.lowStock.length} tone={rep.lowStock.length ? 'warn' : undefined} />
        <Stat label="Valor a precio de venta" value={money(rep.valuationAtPrice)} />
        <Stat label="Movimientos registrados" value={ph.movements.length} />
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input aria-label="Buscar producto" className="input pl-9" placeholder="Buscar producto…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select aria-label="Filtrar por ubicación" className="input w-auto" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value as StockLocation | '')}>
          <option value="">Todas las ubicaciones</option>{LOCS.map((l) => <option key={l} value={l}>{LOCATION_LABELS[l]}</option>)}
        </select>
        <Button onClick={() => setReceiving(true)}><PackagePlus className="h-4 w-4" /> Recibir mercancía</Button>
        <Button variant="secondary" onClick={() => { const moved = ph.quarantineExpired(); setFlash(moved.length ? `${moved.length} lote(s) caducado(s) separados en cuarentena.` : 'No había lotes caducados fuera de cuarentena.'); }}><ShieldAlert className="h-4 w-4" /> Separar caducados</Button>
      </div>
      {flash && <Notice tone="success">{flash}</Notice>}
      <Card className="p-0 sm:p-0">
        <ul className="divide-y divide-slate-200/70 dark:divide-white/10">
          {products.map((p) => {
            const s = stockSummary(state, p.id, ph.simDate);
            const batches = ph.batches.filter((b) => b.productId === p.id).sort((a, b) => a.expiry.localeCompare(b.expiry));
            const fefoFirst = fefoBatches(state, p.id, ph.simDate)[0]?.id;
            const isOpen = open === p.id;
            return (
              <li key={p.id}>
                <button type="button" onClick={() => setOpen(isOpen ? null : p.id)} aria-expanded={isOpen} className="flex w-full flex-wrap items-center gap-2 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-white/5">
                  <ChevronDown className={cn('h-4 w-4 shrink-0 transition-transform', isOpen && 'rotate-180')} />
                  <span className="min-w-0 flex-1"><span className="block truncate font-medium">{p.name} <span className="font-normal text-slate-500">· {p.strength} · {p.form}</span></span><span className="block text-xs text-slate-500">{MONOGRAPH_MAP.get(p.drugId)?.dci} · {STORAGE_LABELS[p.storage]}</span></span>
                  <Badge tone={s.available < 10 ? 'amber' : 'emerald'}>{s.available} disp.</Badge>
                  {s.expired > 0 && <Badge tone="rose">{s.expired} cad.</Badge>}
                  {s.quarantined > 0 && <Badge>{s.quarantined} cuar.</Badge>}
                  {p.requiresPrescription && <Badge tone="pharma">Rx</Badge>}
                </button>
                {isOpen && (
                  <div className="overflow-x-auto px-4 pb-4">
                    <table className="w-full min-w-[640px] text-sm">
                      <thead><tr className="text-left text-xs text-slate-500"><th className="py-1.5">Lote</th><th>Caducidad</th><th>Estado</th><th>Ubicación</th><th className="text-right">Cant.</th><th className="text-right">Acciones</th></tr></thead>
                      <tbody>
                        {batches.map((b) => {
                          const exp = isExpired(b, ph.simDate);
                          const d = daysToExpiry(b, ph.simDate);
                          const coldBad = p.storage === 'refrigeracion' && b.location !== 'refrigerador' && b.location !== 'cuarentena';
                          return (
                            <tr key={b.id} className="border-t border-slate-200/70 dark:border-white/10">
                              <td className="py-2 font-mono">{b.lot} {b.id === fefoFirst && <Badge tone="brand">FEFO 1.º</Badge>}</td>
                              <td>{dateEs(b.expiry)}</td>
                              <td>{exp ? <Badge tone="rose">Caducado</Badge> : d <= NEAR_EXPIRY_DAYS ? <Badge tone="amber">{d} días</Badge> : <Badge tone="emerald">Vigente</Badge>} {coldBad && <Badge tone="amber"><Snowflake className="h-3 w-3" /> Fuera de frío</Badge>}</td>
                              <td>
                                <select aria-label={`Ubicación del lote ${b.lot}`} className="input h-8 w-auto py-0 text-xs" value={b.location} onChange={(e) => { const r = ph.move(b.id, e.target.value as StockLocation); setFlash(r.ok ? `Lote ${b.lot} trasladado a ${LOCATION_LABELS[e.target.value as StockLocation]}.` : r.error ?? null); }}>
                                  {LOCS.map((l) => <option key={l} value={l}>{LOCATION_LABELS[l]}</option>)}
                                </select>
                              </td>
                              <td className="text-right tabular-nums">{b.quantity}</td>
                              <td className="text-right"><Button size="sm" variant="ghost" onClick={() => setAdjusting({ batchId: b.id, qty: String(b.quantity), note: '' })}>Ajustar</Button></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </li>
            );
          })}
          {!products.length && <li className="p-6 text-center text-sm text-slate-500">Sin productos para este filtro.</li>}
        </ul>
      </Card>
      <Card>
        <SectionTitle hint="Últimos 30"><span className="flex items-center gap-2"><History className="h-4 w-4" /> Historial de movimientos</span></SectionTitle>
        {ph.movements.length === 0 ? <p className="text-sm text-slate-500">Aún no hay movimientos. Las recepciones, ventas, traslados y ajustes quedan registrados aquí.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead><tr className="text-left text-xs text-slate-500"><th className="py-1">ID</th><th>Fecha</th><th>Tipo</th><th>Producto</th><th className="text-right">Cant.</th><th>Detalle</th></tr></thead>
              <tbody>
                {[...ph.movements].reverse().slice(0, 30).map((m) => (
                  <tr key={m.id} className="border-t border-slate-200/70 dark:border-white/10">
                    <td className="py-1.5 font-mono text-xs">{m.id}</td><td>{dateEs(m.at.slice(0, 10))}</td><td><Badge>{m.type}</Badge></td>
                    <td>{PRODUCT_MAP.get(m.productId)?.name}</td><td className={cn('text-right tabular-nums', m.quantity < 0 ? 'text-rose-600' : 'text-emerald-600')}>{m.quantity > 0 ? '+' : ''}{m.quantity}</td>
                    <td className="text-xs text-slate-500">{m.from ? LOCATION_LABELS[m.from] : ''}{m.from && m.to ? ' → ' : ''}{m.to ? LOCATION_LABELS[m.to] : ''}{m.note ? ` · ${m.note}` : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Modal open={receiving} onClose={() => setReceiving(false)} title="Recepción de mercancía"><ReceiveForm onClose={() => setReceiving(false)} /></Modal>
      <Modal open={!!adjusting} onClose={() => setAdjusting(null)} title="Ajuste de inventario" footer={<>
        <Button variant="secondary" onClick={() => setAdjusting(null)}>Cancelar</Button>
        <Button onClick={() => { if (!adjusting) return; const r = ph.adjust(adjusting.batchId, Number(adjusting.qty), adjusting.note); if (r.ok) { setFlash('Ajuste registrado.'); setAdjusting(null); } else setAdjusting({ ...adjusting, error: r.error }); }}>Guardar ajuste</Button>
      </>}>
        {adjusting && (
          <div className="space-y-3">
            <Field label="Cantidad física contada" inputMode="numeric" value={adjusting.qty} onChange={(e) => setAdjusting({ ...adjusting, qty: e.target.value.replace(/\D/g, '') })} />
            <Field label="Motivo del ajuste (obligatorio)" value={adjusting.note} onChange={(e) => setAdjusting({ ...adjusting, note: e.target.value })} maxLength={120} placeholder="Ej.: conteo cíclico, rotura documentada…" />
            {adjusting.error && <Notice tone="danger">{adjusting.error}</Notice>}
          </div>
        )}
      </Modal>
    </div>
  );
}
