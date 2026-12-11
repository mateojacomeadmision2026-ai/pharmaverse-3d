import { useMemo, useState } from 'react';
import { MessageSquare, PackageCheck, CalendarX2, Snowflake } from 'lucide-react';
import { Button, Badge, Notice } from '@/components/ui';
import { CONSULTATIONS } from '@/data/pharmacy/scenarios';
import { PRODUCT_MAP, LOCATION_LABELS } from '@/data/pharmacy/catalog';
import { isExpired, daysToExpiry } from '@/engines/inventoryEngine';
import { usePharmacy } from '@/stores/pharmacyStore';
import type { DeliveryLine, EventResult } from '@/engines/shiftEngine';
import type { StockLocation } from '@/types';
import { dateEs } from '@/lib/format';
import { cn } from '@/lib/cn';

export function ConsultEvent({ consultationId, index, onDone }: { consultationId: string; index: number; onDone: (r: EventResult) => void }) {
  const c = CONSULTATIONS.find((x) => x.id === consultationId)!;
  const [pick, setPick] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const chosen = pick !== null ? c.options[pick] : null;
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-ink-900 dark:ring-white/10">
        <p className="flex items-center gap-2 font-semibold"><MessageSquare className="h-4 w-4" /> {c.title}</p>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{c.situation}</p>
      </div>
      <div className="grid gap-2" role="radiogroup" aria-label="Respuesta a la consulta">
        {c.options.map((o, i) => (
          <label key={i} className={cn('flex cursor-pointer gap-2 rounded-xl bg-white px-3 py-2.5 text-sm ring-1 dark:bg-ink-900', done && o.correct ? 'ring-emerald-400' : done && pick === i ? 'ring-rose-400' : pick === i ? 'ring-brand-500' : 'ring-slate-200 dark:ring-white/10')}>
            <input type="radio" name={`c-${c.id}`} checked={pick === i} disabled={done} onChange={() => setPick(i)} /> {o.text}
          </label>
        ))}
      </div>
      {!done ? <Button disabled={pick === null} onClick={() => setDone(true)}>Responder</Button> : (
        <>
          <Notice tone={chosen?.correct ? 'success' : 'warn'}>{chosen?.feedback}</Notice>
          <Button onClick={() => onDone({ index, points: chosen?.correct ? 20 : 0, max: 20, ok: !!chosen?.correct, notes: [chosen?.correct ? `Consulta «${c.title}» resuelta correctamente.` : `Consulta «${c.title}»: ${chosen?.feedback}`] })}>Registrar y continuar</Button>
        </>
      )}
    </div>
  );
}

export function ReceptionEvent({ delivery, index, onDone }: { delivery: DeliveryLine[]; index: number; onDone: (r: EventResult) => void }) {
  const receive = usePharmacy((s) => s.receive);
  const simDate = usePharmacy((s) => s.simDate);
  const [choice, setChoice] = useState<Record<number, { action: 'aceptar' | 'rechazar' | ''; location: StockLocation }>>(() => Object.fromEntries(delivery.map((_, i) => [i, { action: '', location: 'estanteria' as StockLocation }])));
  const [result, setResult] = useState<{ points: number; notes: string[] } | null>(null);

  const submit = () => {
    let points = 0;
    const notes: string[] = [];
    delivery.forEach((l, i) => {
      const c = choice[i]!;
      const p = PRODUCT_MAP.get(l.productId);
      if (c.action === l.expected) points += 5; else notes.push(`${p?.name} (${l.lot}): la acción correcta era «${l.expected}». ${l.reason}`);
      if (c.action === 'aceptar') {
        const r = receive({ productId: l.productId, lot: l.lot, expiry: l.expiry, quantity: l.quantity, location: c.location });
        if (!r.ok) notes.push(`Sistema: ${r.error}`);
        else {
          r.warnings.forEach((w) => notes.push(`Aviso (${p?.name}): ${w}`));
          if (l.expected === 'aceptar' && l.expectedLocations.includes(c.location)) points += 5;
          else if (l.expected === 'aceptar') notes.push(`${p?.name}: ubicación incorrecta (${LOCATION_LABELS[c.location]}). Correcta: ${l.expectedLocations.map((x) => LOCATION_LABELS[x]).join(' o ')}.`);
        }
      } else if (c.action === 'rechazar' && l.expected === 'rechazar') {
        points += 5;
        notes.push(`${p?.name} (${l.lot}) rechazado y documentado. ${l.reason}`);
      }
    });
    setResult({ points, notes });
  };

  return (
    <div className="space-y-4">
      <p className="flex items-center gap-2 text-sm"><PackageCheck className="h-4 w-4" /> Llega un pedido del distribuidor (ficticio). Verifica cada línea: acepta o rechaza y elige la ubicación.</p>
      <div className="space-y-2">
        {delivery.map((l, i) => {
          const p = PRODUCT_MAP.get(l.productId)!;
          const c = choice[i]!;
          return (
            <div key={i} className="grid gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-ink-900 dark:ring-white/10 md:grid-cols-[1fr_auto_auto] md:items-center">
              <div className="text-sm">
                <p className="font-medium">{p.name} <span className="text-slate-500">· {p.strength}</span></p>
                <p className="text-slate-600 dark:text-slate-300">Lote <span className="font-mono">{l.lot}</span> · vence {dateEs(l.expiry)} · {l.quantity} u. {p.storage === 'refrigeracion' && <Badge tone="sim"><Snowflake className="h-3 w-3" /> 2–8 °C</Badge>}</p>
              </div>
              <select aria-label={`Acción para ${p.name}`} className="input md:w-36" value={c.action} disabled={!!result} onChange={(e) => setChoice((s) => ({ ...s, [i]: { ...c, action: e.target.value as 'aceptar' } }))}>
                <option value="">— Acción —</option><option value="aceptar">Aceptar</option><option value="rechazar">Rechazar</option>
              </select>
              <select aria-label={`Ubicación para ${p.name}`} className="input md:w-40" value={c.location} disabled={!!result || c.action !== 'aceptar'} onChange={(e) => setChoice((s) => ({ ...s, [i]: { ...c, location: e.target.value as StockLocation } }))}>
                {(['estanteria', 'almacen', 'refrigerador'] as StockLocation[]).map((x) => <option key={x} value={x}>{LOCATION_LABELS[x]}</option>)}
              </select>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-500">Fecha simulada: {dateEs(simDate)}.</p>
      {!result ? <Button disabled={Object.values(choice).some((c) => !c.action)} onClick={submit}>Registrar recepción</Button> : (
        <>
          <Notice tone={result.points === delivery.length * 10 ? 'success' : 'warn'} title={`Recepción: ${result.points}/${delivery.length * 10} puntos`}><ul className="list-disc pl-4">{result.notes.map((n, i) => <li key={i}>{n}</li>)}</ul></Notice>
          <Button onClick={() => onDone({ index, points: result.points, max: delivery.length * 10, ok: result.points === delivery.length * 10, notes: result.notes })}>Continuar</Button>
        </>
      )}
    </div>
  );
}

export function ExpiryEvent({ index, onDone }: { index: number; onDone: (r: EventResult) => void }) {
  const { batches, simDate, move } = usePharmacy();
  const candidates = useMemo(() => batches.filter((b) => b.quantity > 0 && b.location !== 'cuarentena' && daysToExpiry(b, simDate) <= 120).sort((a, b) => a.expiry.localeCompare(b.expiry)), [batches, simDate]);
  const [frozen] = useState(candidates);
  const [sel, setSel] = useState<string[]>([]);
  const [result, setResult] = useState<{ points: number; max: number; notes: string[] } | null>(null);
  const submit = () => {
    let points = 0;
    const notes: string[] = [];
    for (const b of frozen) {
      const exp = isExpired(b, simDate);
      const chosen = sel.includes(b.id);
      const p = PRODUCT_MAP.get(b.productId);
      if (exp === chosen) points += 5;
      else notes.push(exp ? `${p?.name} lote ${b.lot} está caducado y debía separarse.` : `${p?.name} lote ${b.lot} aún no caduca (${daysToExpiry(b, simDate)} días): se mantiene a la venta con rotación FEFO.`);
      if (chosen) move(b.id, 'cuarentena');
    }
    if (!notes.length) notes.push('Todos los lotes caducados se separaron correctamente.');
    setResult({ points, max: frozen.length * 5, notes });
  };
  return (
    <div className="space-y-4">
      <p className="flex items-center gap-2 text-sm"><CalendarX2 className="h-4 w-4" /> Revisa los lotes que caducan en los próximos 120 días. Marca los que deben separarse en cuarentena.</p>
      {frozen.length === 0 ? <Notice tone="success">No hay lotes próximos a caducar. Tarea completada.</Notice> : (
        <div className="grid gap-1.5">
          {frozen.map((b) => {
            const d = daysToExpiry(b, simDate);
            return (
              <label key={b.id} className={cn('flex cursor-pointer flex-wrap items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm ring-1 dark:bg-ink-900', sel.includes(b.id) ? 'ring-brand-500' : 'ring-slate-200 dark:ring-white/10')}>
                <input type="checkbox" checked={sel.includes(b.id)} disabled={!!result} onChange={() => setSel((s) => (s.includes(b.id) ? s.filter((x) => x !== b.id) : [...s, b.id]))} />
                <span className="font-medium">{PRODUCT_MAP.get(b.productId)?.name}</span>
                <span className="font-mono text-xs">{b.lot}</span>
                <span>vence {dateEs(b.expiry)}</span>
                <span className="text-xs text-slate-500">({d >= 0 ? `faltan ${d} días` : `hace ${-d} días`})</span>
                <span className="text-xs text-slate-500">{LOCATION_LABELS[b.location]} · {b.quantity} u.</span>
              </label>
            );
          })}
        </div>
      )}
      {!result ? <Button onClick={submit}>Aplicar</Button> : (
        <>
          <Notice tone={result.points === result.max ? 'success' : 'warn'} title={`Caducidades: ${result.points}/${result.max} puntos`}><ul className="list-disc pl-4">{result.notes.map((n, i) => <li key={i}>{n}</li>)}</ul></Notice>
          <Button onClick={() => onDone({ index, ...result, ok: result.points === result.max })}>Continuar</Button>
        </>
      )}
    </div>
  );
}

export function ColdChainEvent({ index, onDone }: { index: number; onDone: (r: EventResult) => void }) {
  const { batches, move } = usePharmacy();
  const [frozen] = useState(() => batches.filter((b) => PRODUCT_MAP.get(b.productId)?.storage === 'refrigeracion' && b.quantity > 0 && b.location !== 'cuarentena'));
  const [choice, setChoice] = useState<Record<string, 'conforme' | 'cuarentena' | ''>>({});
  const [result, setResult] = useState<{ points: number; max: number; notes: string[] } | null>(null);
  const submit = () => {
    let points = 0;
    const notes: string[] = [];
    for (const b of frozen) {
      const expected = b.location === 'refrigerador' ? 'conforme' : 'cuarentena';
      const c = choice[b.id];
      if (c === expected) points += 10;
      else notes.push(expected === 'cuarentena' ? `Lote ${b.lot} encontrado en ${LOCATION_LABELS[b.location]}: no se puede garantizar la cadena de frío. Debe separarse en cuarentena hasta evaluar su estabilidad; nunca devolverse al refrigerador como si nada.` : `Lote ${b.lot} se conserva correctamente en el refrigerador.`);
      if (c === 'cuarentena') move(b.id, 'cuarentena');
    }
    if (!notes.length) notes.push('Control de cadena de frío correcto.');
    notes.push('Registro conceptual de temperatura del refrigerador: 4,8 °C (dentro de 2–8 °C).');
    setResult({ points, max: frozen.length * 10, notes });
  };
  return (
    <div className="space-y-4">
      <p className="flex items-center gap-2 text-sm"><Snowflake className="h-4 w-4" /> Inspecciona los productos de cadena de frío (2–8 °C) y decide para cada lote.</p>
      {frozen.length === 0 && <Notice tone="success">No hay productos de cadena de frío en existencia.</Notice>}
      <div className="grid gap-2">
        {frozen.map((b) => (
          <div key={b.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-3 text-sm ring-1 ring-slate-200 dark:bg-ink-900 dark:ring-white/10">
            <span className="font-medium">{PRODUCT_MAP.get(b.productId)?.name}</span><span className="font-mono text-xs">{b.lot}</span>
            <Badge tone={b.location === 'refrigerador' ? 'sim' : 'amber'}>Hallado en: {LOCATION_LABELS[b.location]}</Badge>
            <select aria-label={`Decisión para el lote ${b.lot}`} className="input ml-auto w-auto" value={choice[b.id] ?? ''} disabled={!!result} onChange={(e) => setChoice((s) => ({ ...s, [b.id]: e.target.value as 'conforme' }))}>
              <option value="">— Decisión —</option><option value="conforme">Conforme</option><option value="cuarentena">Separar en cuarentena</option>
            </select>
          </div>
        ))}
      </div>
      {!result ? <Button disabled={frozen.some((b) => !choice[b.id])} onClick={submit}>Registrar control</Button> : (
        <>
          <Notice tone={result.points === result.max ? 'success' : 'warn'} title={`Cadena de frío: ${result.points}/${result.max} puntos`}><ul className="list-disc pl-4">{result.notes.map((n, i) => <li key={i}>{n}</li>)}</ul></Notice>
          <Button onClick={() => onDone({ index, ...result, ok: result.points === result.max })}>Continuar</Button>
        </>
      )}
    </div>
  );
}
