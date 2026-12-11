import { useMemo, useState } from 'react';
import { Factory, CheckCircle2, XCircle, Search } from 'lucide-react';
import { PageHeader, Card, Tabs, Badge, Button, Notice, SectionTitle, Stat, SliderField } from '@/components/ui';
import { SimLineChart } from '@/components/charts/LineChartCard';
import { BATCHES, SPECS, checkSpec, evaluateBatch, controlChartData, controlViolations, recallScenario } from '@/engines/qualityEngine';
import { useLab } from '@/stores/labStore';
import { fmt } from '@/lib/format';
import { cn } from '@/lib/cn';

const PIPELINE = [
  { phase: 'Descubrimiento', text: 'Identificación de la diana, cribado de compuestos, optimización de cabezas de serie (relación estructura-actividad).' },
  { phase: 'Preclínica', text: 'Farmacología y toxicología en modelos no clínicos, desarrollo analítico y de formulación, buenas prácticas de laboratorio.' },
  { phase: 'Fase I', text: 'Primeros estudios en humanos (habitualmente voluntarios sanos, número reducido): seguridad, tolerabilidad y farmacocinética.' },
  { phase: 'Fase II', text: 'Pacientes con la enfermedad: prueba de concepto, rango de dosis, seguridad adicional.' },
  { phase: 'Fase III', text: 'Estudios amplios, a menudo aleatorizados y controlados, para confirmar eficacia y caracterizar la seguridad.' },
  { phase: 'Registro', text: 'Evaluación por la autoridad regulatoria (p. ej., FDA en EE. UU., EMA en la UE, ARCSA en Ecuador) del expediente de calidad, seguridad y eficacia.' },
  { phase: 'Fase IV / farmacovigilancia', text: 'Vigilancia poscomercialización: detección de reacciones raras, nuevas poblaciones y uso en condiciones reales.' },
];

function Release() {
  const lab = useLab();
  const [sel, setSel] = useState(BATCHES[0]!.id);
  const b = BATCHES.find((x) => x.id === sel)!;
  const decided = lab.industryDecisions[b.id];
  const ev = evaluateBatch(b);
  const correct = Object.values(lab.industryDecisions).filter((d) => d.correct).length;
  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
      <Card className="h-fit p-2 sm:p-2">
        <p className="px-2 pb-1 pt-2 text-xs text-slate-500">Lotes pendientes de disposición · {correct}/{BATCHES.length} correctos</p>
        {BATCHES.map((x) => { const d = lab.industryDecisions[x.id]; return (
          <button key={x.id} type="button" onClick={() => setSel(x.id)} aria-current={sel === x.id} className={cn('flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm', sel === x.id ? 'bg-brand-50 dark:bg-brand-500/15' : 'hover:bg-slate-100 dark:hover:bg-white/5')}>
            <span className="font-mono">{x.id}</span><span className="min-w-0 flex-1 truncate text-xs text-slate-500">{x.product}</span>{d && (d.correct ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-rose-500" />)}
          </button>
        ); })}
        <Button size="sm" variant="ghost" className="mt-2 w-full" onClick={() => lab.resetIndustry()}>Reiniciar decisiones</Button>
      </Card>
      <Card>
        <SectionTitle hint="Certificado de análisis (ficticio)">{b.id} · {b.product}</SectionTitle>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead><tr className="text-left text-xs text-slate-500"><th className="py-1.5">Ensayo</th><th>Especificación</th><th>Resultado</th>{decided && <th>Conforme</th>}</tr></thead>
            <tbody>{SPECS.filter((s) => b.results[s.id] !== undefined).map((s) => { const v = b.results[s.id]!; const ok = checkSpec(s, v); return (
              <tr key={s.id} className="border-t border-slate-200/70 dark:border-white/10"><td className="py-2">{s.label}</td><td className="text-slate-500">{s.kind === 'pass-fail' ? 'Conforme' : `${s.min !== undefined ? `≥ ${s.min}` : ''}${s.min !== undefined && s.max !== undefined ? ' y ' : ''}${s.max !== undefined ? `≤ ${s.max}` : ''} ${s.unit}`}</td><td className="tabular-nums">{typeof v === 'boolean' ? (v ? 'Conforme' : 'No conforme') : `${v} ${s.unit}`}</td>{decided && <td>{ok ? <Badge tone="emerald">Sí</Badge> : <Badge tone="rose">No</Badge>}</td>}</tr>
            ); })}</tbody>
          </table>
        </div>
        <p className="mt-3 text-sm"><strong>Registro de lote:</strong> {b.notes.join(' ')}</p>
        {!decided ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="success" onClick={() => lab.recordIndustryDecision(b.id, 'liberar', b.expected === 'liberar')}>Liberar</Button>
            <Button variant="secondary" onClick={() => lab.recordIndustryDecision(b.id, 'investigar', b.expected === 'investigar')}><Search className="h-4 w-4" /> Abrir investigación</Button>
            <Button variant="danger" onClick={() => lab.recordIndustryDecision(b.id, 'rechazar', b.expected === 'rechazar')}>Rechazar</Button>
          </div>
        ) : (
          <Notice className="mt-4" tone={decided.correct ? 'success' : 'warn'} title={decided.correct ? `Decisión correcta: ${decided.decision}` : `Decidiste «${decided.decision}»; lo esperado era «${b.expected}»`}>{b.explanation}{ev.failures.length > 0 && ` Ensayos fuera de especificación: ${ev.failures.map((f) => f.label).join(', ')}.`}</Notice>
        )}
        <p className="mt-3 text-xs text-slate-500">Especificaciones didácticas inspiradas en ensayos farmacopeicos habituales; no reproducen ninguna monografía oficial.</p>
      </Card>
    </div>
  );
}

function Recall() {
  const lab = useLab();
  const [seed, setSeed] = useState(1);
  const sc = useMemo(() => recallScenario(seed), [seed]);
  const [sel, setSel] = useState<string[]>([]);
  const [done, setDone] = useState<{ score: number; total: number } | null>(null);
  const affectedCustomers = new Set(sc.records.filter((r) => r.lot === sc.affected).map((r) => r.customer));
  const customers = [...new Set(sc.records.map((r) => r.customer))];
  const submit = () => {
    const tp = sel.filter((c) => affectedCustomers.has(c)).length;
    const fp = sel.filter((c) => !affectedCustomers.has(c)).length;
    const score = Math.max(0, tp - fp);
    setDone({ score, total: affectedCustomers.size });
    lab.recordRecall(score, affectedCustomers.size);
  };
  return (
    <Card>
      <Notice tone="danger" title={`Alerta de calidad: retirada del lote ${sc.affected}`}>Se ha confirmado un defecto de calidad (escenario ficticio). Identifica a todos los destinatarios del lote afectado usando los registros de distribución.</Notice>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead><tr className="text-left text-xs text-slate-500"><th className="py-1">Albarán</th><th>Cliente</th><th>Lote</th><th className="text-right">Unidades</th><th>Fecha</th></tr></thead>
          <tbody>{sc.records.map((r) => <tr key={r.id} className={cn('border-t border-slate-200/70 dark:border-white/10', done && r.lot === sc.affected && 'bg-rose-50 dark:bg-rose-500/10')}><td className="py-1.5 font-mono text-xs">{r.id}</td><td>{r.customer}</td><td className="font-mono">{r.lot}</td><td className="text-right tabular-nums">{r.quantity}</td><td>{r.date}</td></tr>)}</tbody>
        </table>
      </div>
      <SectionTitle>Clientes a notificar</SectionTitle>
      <div className="grid gap-2 sm:grid-cols-2">{customers.map((c) => <label key={c} className={cn('flex items-center gap-2 rounded-xl px-3 py-2 text-sm ring-1', done ? (affectedCustomers.has(c) ? 'ring-emerald-400' : sel.includes(c) ? 'ring-rose-400' : 'ring-slate-200 dark:ring-white/10') : sel.includes(c) ? 'ring-brand-500' : 'ring-slate-200 dark:ring-white/10')}><input type="checkbox" disabled={!!done} checked={sel.includes(c)} onChange={() => setSel((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]))} /> {c}</label>)}</div>
      {!done ? <Button className="mt-4" onClick={submit} disabled={!sel.length}>Emitir notificaciones de retirada</Button> : (
        <>
          <Notice className="mt-4" tone={done.score === done.total ? 'success' : 'warn'} title={`Trazabilidad: ${done.score}/${done.total}`}>La trazabilidad por lote permite una retirada dirigida. Notificar a clientes no afectados genera costos y confusión; omitir uno deja producto defectuoso en el mercado.</Notice>
          <Button className="mt-3" variant="secondary" onClick={() => { setSeed((s) => s + 1); setSel([]); setDone(null); }}>Nuevo escenario</Button>
        </>
      )}
    </Card>
  );
}

function ControlChart() {
  const [seed, setSeed] = useState(3);
  const [shift, setShift] = useState(0);
  const d = useMemo(() => controlChartData(seed, 30, 100, 1.2, 15, shift), [seed, shift]);
  const v = controlViolations(d.points, d.center, d.ucl, d.lcl);
  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
      <Card className="space-y-4">
        <SliderField label="Desplazamiento del proceso desde el lote 16" value={shift} min={0} max={5} step={0.1} unit="%" onChange={setShift} hint="Simula una causa asignable" />
        <Button variant="secondary" onClick={() => setSeed((s) => s + 1)}>Nuevos datos</Button>
      </Card>
      <div className="min-w-0 space-y-3">
        <Card><SimLineChart ariaLabel="Gráfico de control de valoración" data={d.points.map((p) => ({ lote: p.i, valoracion: p.y }))} xKey="lote" xLabel="Lote" yLabel="Valoración (%)" series={[{ key: 'valoracion', label: 'Valoración', color: '#3b6cf5' }]} refLines={[{ y: d.center, label: 'Media' }, { y: d.ucl, label: 'LCS (+3σ)', color: '#e11d48' }, { y: d.lcl, label: 'LCI (−3σ)', color: '#e11d48' }]} xDomain={[1, 30]} yDomain={[94, 106]} /></Card>
        <div className="grid grid-cols-3 gap-3"><Stat label="Media objetivo" value={`${fmt(d.center)} %`} /><Stat label="Límites" value={`${fmt(d.lcl)}–${fmt(d.ucl)} %`} /><Stat label="Señales" value={v.length} tone={v.length ? 'warn' : 'good'} /></div>
        {v.length > 0 && <Notice tone="warn"><ul className="list-disc pl-4">{v.map((x, i) => <li key={i}>Lote {x.i}: {x.rule}</li>)}</ul></Notice>}
      </div>
    </div>
  );
}

export default function IndustryPage() {
  const [tab, setTab] = useState<'pipeline' | 'liberacion' | 'control' | 'retirada'>('pipeline');
  return (
    <div>
      <PageHeader icon={<Factory className="h-5 w-5" />} eyebrow="Especialización" title="Industria farmacéutica" subtitle="Desarrollo de medicamentos, control de calidad, liberación de lotes y trazabilidad. Escenarios ficticios." />
      <Tabs label="Secciones de industria" value={tab} onChange={setTab} tabs={[{ value: 'pipeline', label: 'I+D' }, { value: 'liberacion', label: 'Liberación de lotes' }, { value: 'control', label: 'Control estadístico' }, { value: 'retirada', label: 'Retirada y trazabilidad' }]} />
      {tab === 'pipeline' && (
        <ol className="relative space-y-3 border-l-2 border-brand-200 pl-6 dark:border-brand-500/30">
          {PIPELINE.map((p, i) => <li key={p.phase} className="card p-4"><span className="absolute -left-[11px] mt-1 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-[10px] font-bold text-white">{i + 1}</span><p className="font-semibold">{p.phase}</p><p className="text-sm text-slate-600 dark:text-slate-300">{p.text}</p></li>)}
          <Notice>Las buenas prácticas (BPL, BPC/ICH E6, BPF/GMP) y la gestión de riesgos de calidad (ICH Q9) acompañan todo el ciclo. Duraciones y tasas de éxito varían mucho entre áreas terapéuticas; no se muestran cifras sin fuente verificada.</Notice>
        </ol>
      )}
      {tab === 'liberacion' && <Release />}
      {tab === 'control' && <ControlChart />}
      {tab === 'retirada' && <Recall />}
    </div>
  );
}
