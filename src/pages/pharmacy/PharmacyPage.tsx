import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Store, Snowflake, Archive, ShieldAlert, Package, ScanBarcode, Users, RotateCcw } from 'lucide-react';
import { PageHeader, Tabs, Notice, Button, Badge } from '@/components/ui';
import { usePharmacy } from '@/stores/pharmacyStore';
import { PRODUCT_MAP, LOCATION_LABELS } from '@/data/pharmacy/catalog';
import { isExpired } from '@/engines/inventoryEngine';
import { ShiftView } from './ShiftView';
import { InventoryView } from './InventoryView';
import { CashView } from './CashView';
import type { StockLocation } from '@/types';
import { dateEs } from '@/lib/format';
import { cn } from '@/lib/cn';

type Tab = 'mapa' | 'turno' | 'inventario' | 'caja';

const ZONES: { id: StockLocation | 'caja' | 'atencion'; label: string; Icon: typeof Store; cls: string; desc: string }[] = [
  { id: 'atencion', label: 'Atención al paciente', Icon: Users, cls: 'md:col-span-2 from-brand-500/15 to-brand-500/5', desc: 'Recepción de recetas y consultas (turnos).' },
  { id: 'mostrador', label: 'Mostrador', Icon: ScanBarcode, cls: 'from-pharma-500/15 to-pharma-500/5', desc: 'Productos preparados para entrega.' },
  { id: 'caja', label: 'Caja', Icon: Store, cls: 'from-emerald-500/15 to-emerald-500/5', desc: 'Cobro y registro de ventas.' },
  { id: 'estanteria', label: 'Estantería', Icon: Package, cls: 'md:col-span-2 from-slate-500/15 to-slate-500/5', desc: 'Exhibición y dispensación diaria.' },
  { id: 'almacen', label: 'Almacén', Icon: Archive, cls: 'from-amber-500/15 to-amber-500/5', desc: 'Reserva y armario de controlados.' },
  { id: 'refrigerador', label: 'Refrigerador 2–8 °C', Icon: Snowflake, cls: 'from-cyan-500/20 to-cyan-500/5', desc: 'Cadena de frío.' },
  { id: 'cuarentena', label: 'Cuarentena', Icon: ShieldAlert, cls: 'md:col-span-2 from-rose-500/15 to-rose-500/5', desc: 'Caducados y no conformes: no dispensables.' },
];

export default function PharmacyPage() {
  const ph = usePharmacy();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) || (ph.shift ? 'turno' : 'mapa');
  const setTab = (t: Tab) => setParams({ tab: t }, { replace: true });
  const [locFilter, setLocFilter] = useState<StockLocation | ''>('');

  if (!ph.initialized) return <p role="status" className="text-sm text-slate-500">Preparando el inventario inicial…</p>;

  const zoneStats = (loc: StockLocation) => {
    const bs = ph.batches.filter((b) => b.location === loc && b.quantity > 0);
    return { lots: bs.length, units: bs.reduce((s, b) => s + b.quantity, 0), expired: bs.filter((b) => isExpired(b, ph.simDate)).length, cold: bs.filter((b) => PRODUCT_MAP.get(b.productId)?.storage === 'refrigeracion' && loc !== 'refrigerador').length };
  };

  return (
    <div>
      <PageHeader icon={<Store className="h-5 w-5" />} eyebrow="Experiencia A" title="Farmacia virtual" subtitle={<>Fecha simulada: <strong>{dateEs(ph.simDate)}</strong>. Pacientes, recetas, lotes y precios son ficticios.</>}
        actions={<Button variant="ghost" size="sm" onClick={() => { if (confirm('¿Restablecer la farmacia? Se reinician inventario, caja y turno (tu XP no cambia).')) ph.resetPharmacy(); }}><RotateCcw className="h-4 w-4" /> Restablecer farmacia</Button>} />
      <Tabs label="Secciones de la farmacia" value={tab} onChange={setTab} tabs={[{ value: 'mapa', label: 'Mapa de zonas' }, { value: 'turno', label: ph.shift && !ph.shift.finished ? 'Turno en curso' : 'Turno' }, { value: 'inventario', label: 'Inventario' }, { value: 'caja', label: 'Caja' }]} />
      {tab === 'mapa' && (
        <div className="space-y-4">
          <Notice>Selecciona una zona para ver sus lotes en el inventario. Para atender pacientes, inicia un turno.</Notice>
          <div className="grid gap-3 md:grid-cols-4">
            {ZONES.map((z) => {
              const isStock = z.id !== 'caja' && z.id !== 'atencion';
              const st = isStock ? zoneStats(z.id as StockLocation) : null;
              const go = () => { if (z.id === 'caja') setTab('caja'); else if (z.id === 'atencion') setTab('turno'); else { setLocFilter(z.id as StockLocation); setTab('inventario'); } };
              return (
                <button key={z.id} type="button" onClick={go} className={cn('card min-h-32 bg-gradient-to-br p-4 text-left transition hover:shadow-lift', z.cls)}>
                  <z.Icon className="h-6 w-6 text-slate-700 dark:text-slate-200" aria-hidden />
                  <p className="mt-2 font-semibold text-slate-900 dark:text-white">{z.label}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{z.desc}</p>
                  {st && <p className="mt-2 flex flex-wrap gap-1 text-xs"><Badge>{st.lots} lotes · {st.units} u.</Badge>{st.expired > 0 && z.id !== 'cuarentena' && <Badge tone="rose">{st.expired} caducado(s)</Badge>}{st.cold > 0 && <Badge tone="amber">{st.cold} fuera de frío</Badge>}</p>}
                  {z.id === 'atencion' && <p className="mt-2 text-xs"><Badge tone="brand">{ph.shift && !ph.shift.finished ? 'Turno en curso' : 'Sin turno activo'}</Badge></p>}
                  {z.id === 'caja' && <p className="mt-2 text-xs"><Badge tone="emerald">{ph.cash.length} operaciones</Badge></p>}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-500">Ubicaciones válidas: {Object.values(LOCATION_LABELS).join(', ')}.</p>
        </div>
      )}
      {tab === 'turno' && <ShiftView />}
      {tab === 'inventario' && <InventoryView locationFilter={locFilter} setLocationFilter={setLocFilter} />}
      {tab === 'caja' && <CashView />}
    </div>
  );
}
