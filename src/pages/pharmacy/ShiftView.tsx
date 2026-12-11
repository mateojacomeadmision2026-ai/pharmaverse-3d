import { useState } from 'react';
import { Play, Flag, RotateCcw, Trophy, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { Button, Card, Badge, Notice, Progress, SectionTitle, Stat, Field } from '@/components/ui';
import { usePharmacy } from '@/stores/pharmacyStore';
import { useProgress } from '@/stores/progressStore';
import { EVENT_LABELS, shiftSummary, type EventResult } from '@/engines/shiftEngine';
import { RxEvent } from './RxEvent';
import { ConsultEvent, ReceptionEvent, ExpiryEvent, ColdChainEvent } from './TaskEvents';
import { money, pct } from '@/lib/format';
import { cn } from '@/lib/cn';

export function ShiftView() {
  const ph = usePharmacy();
  const recordShift = useProgress((s) => s.recordShift);
  const [seedInput, setSeedInput] = useState('');
  const [recorded, setRecorded] = useState<string | null>(null);
  const shift = ph.shift;

  if (!shift) {
    return (
      <Card>
        <SectionTitle>Nuevo turno</SectionTitle>
        <p className="text-sm text-slate-600 dark:text-slate-300">Un turno contiene 7 eventos: pacientes con receta, una consulta en el mostrador y una tarea de inventario (recepción, caducidades o cadena de frío). Cada evento se puntúa y al final verás tu resumen con margen de caja ficticio.</p>
        <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
          <li className="rounded-xl bg-slate-50 p-3 dark:bg-white/5"><strong>Inicio:</strong> se genera un turno reproducible a partir de una semilla.</li>
          <li className="rounded-xl bg-slate-50 p-3 dark:bg-white/5"><strong>Desarrollo:</strong> revisas recetas, decides, dispensas con FEFO y gestionas inventario.</li>
          <li className="rounded-xl bg-slate-50 p-3 dark:bg-white/5"><strong>Cierre:</strong> puntuación, errores explicados, ingresos y margen.</li>
        </ul>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <Button size="lg" onClick={() => ph.startShift(seedInput ? Number(seedInput) : undefined)}><Play className="h-4 w-4" /> Iniciar turno</Button>
          <Field label="Semilla (opcional, para repetir un turno)" inputMode="numeric" value={seedInput} onChange={(e) => setSeedInput(e.target.value.replace(/\D/g, '').slice(0, 9))} className="w-64" placeholder="Aleatoria" />
        </div>
      </Card>
    );
  }

  const sum = shiftSummary(shift);
  const ev = shift.events[shift.current];
  const resultFor = (i: number) => shift.results.find((r) => r.index === i);

  const onDone = (r: EventResult) => {
    ph.recordEventResult(r);
    ph.nextEvent();
  };

  const finalize = () => {
    ph.finishShift();
    if (recorded !== shift.id) {
      const s = shiftSummary(usePharmacy.getState().shift!);
      recordShift({ id: shift.id, score: Math.round(s.pct * 100), patients: shift.results.length, revenue: shift.revenue, pct: s.pct });
      setRecorded(shift.id);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
      <Card className="h-fit">
        <div className="mb-3 flex items-center justify-between"><p className="font-semibold">Turno #{shift.seed}</p><Badge tone="brand">{Math.min(shift.current, shift.events.length)}/{shift.events.length}</Badge></div>
        <Progress value={shift.results.length / shift.events.length} label="Progreso del turno" />
        <ol className="mt-3 space-y-1">
          {shift.events.map((e, i) => {
            const r = resultFor(i);
            return (
              <li key={i} className={cn('flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm', i === shift.current && !shift.finished ? 'bg-brand-50 font-medium dark:bg-brand-500/15' : '')}>
                {r ? (r.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-label="Correcto" /> : <XCircle className="h-4 w-4 text-rose-500" aria-label="Con errores" />) : <Clock className="h-4 w-4 text-slate-400" aria-label="Pendiente" />}
                <span className="min-w-0 flex-1 truncate">{EVENT_LABELS[e.kind]}</span>
                {r && <span className="text-xs tabular-nums text-slate-500">{r.points}/{r.max}</span>}
              </li>
            );
          })}
        </ol>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Stat label="Puntos" value={`${sum.points}/${sum.max}`} />
          <Stat label="Ingresos*" value={money(shift.revenue)} />
        </div>
        <p className="mt-1 text-[11px] text-slate-500">*Precios ficticios.</p>
        <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => { if (confirm('¿Abandonar el turno? Se perderá su progreso (el inventario modificado se conserva).')) ph.abandonShift(); }}><RotateCcw className="h-4 w-4" /> Abandonar turno</Button>
      </Card>

      <div className="min-w-0">
        {!shift.finished && ev ? (
          <Card>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">Evento {shift.current + 1} de {shift.events.length}</p>
            <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">{EVENT_LABELS[ev.kind]}</h2>
            {ev.kind === 'receta' && <RxEvent key={`${shift.id}-${shift.current}`} rxId={ev.rxId} index={shift.current} onDone={onDone} />}
            {ev.kind === 'consulta' && <ConsultEvent key={`${shift.id}-${shift.current}`} consultationId={ev.consultationId} index={shift.current} onDone={onDone} />}
            {ev.kind === 'recepcion' && <ReceptionEvent key={`${shift.id}-${shift.current}`} delivery={ev.delivery} index={shift.current} onDone={onDone} />}
            {ev.kind === 'caducidades' && <ExpiryEvent key={`${shift.id}-${shift.current}`} index={shift.current} onDone={onDone} />}
            {ev.kind === 'cadena-frio' && <ColdChainEvent key={`${shift.id}-${shift.current}`} index={shift.current} onDone={onDone} />}
          </Card>
        ) : (
          <Card>
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white"><Trophy className="h-6 w-6" /></span>
              <div><p className="text-xs uppercase tracking-wider text-slate-500">Resumen del turno</p><h2 className="text-2xl font-semibold text-slate-900 dark:text-white">{pct(sum.pct, 0)} de acierto</h2></div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Puntuación" value={`${sum.points}/${sum.max}`} />
              <Stat label="Eventos con errores" value={sum.errors} tone={sum.errors ? 'warn' : 'good'} />
              <Stat label="Ingresos (ficticios)" value={money(shift.revenue)} />
              <Stat label="Margen bruto" value={`${money(sum.margin)} (${pct(sum.marginPct, 0)})`} />
            </div>
            <SectionTitle>Retroalimentación por evento</SectionTitle>
            <ol className="space-y-2">
              {shift.results.sort((a, b) => a.index - b.index).map((r) => (
                <li key={r.index} className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-white/5">
                  <p className="mb-1 flex items-center gap-2 font-medium">{r.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-rose-500" />}{EVENT_LABELS[shift.events[r.index]!.kind]} · {r.points}/{r.max}</p>
                  <ul className="list-disc space-y-0.5 pl-5 text-slate-600 dark:text-slate-300">{r.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
                </li>
              ))}
            </ol>
            {recorded === shift.id ? <Notice tone="success" className="mt-4">Turno registrado en tu perfil.</Notice> : null}
            <div className="mt-4 flex flex-wrap gap-2">
              {recorded !== shift.id && <Button onClick={finalize}><Flag className="h-4 w-4" /> Cerrar turno y guardar resultado</Button>}
              <Button variant="secondary" onClick={() => { ph.abandonShift(); setRecorded(null); }}>Nuevo turno</Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
