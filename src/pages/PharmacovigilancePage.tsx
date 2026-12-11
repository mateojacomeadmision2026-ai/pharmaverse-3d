import { useState } from 'react';
import { ShieldAlert, Trash2, Download } from 'lucide-react';
import { PageHeader, Card, Tabs, Notice, SectionTitle, Button, Field, SelectField, Badge, Stat } from '@/components/ui';
import { NARANJO_ITEMS, naranjoScore, type NaranjoAnswer } from '@/engines/pharmacovigilanceEngine';
import { useLab, type PvReport } from '@/stores/labStore';
import { REFERENCE_MAP } from '@/data/references/references';
import { dateEs } from '@/lib/format';
import { cn } from '@/lib/cn';

const CAT_TONE = { definida: 'rose', probable: 'amber', posible: 'brand', dudosa: 'slate' } as const;

function Naranjo({ answers, setAnswers }: { answers: Record<number, NaranjoAnswer>; setAnswers: (a: Record<number, NaranjoAnswer>) => void }) {
  const r = naranjoScore(answers);
  return (
    <div className="space-y-3">
      {NARANJO_ITEMS.map((it) => (
        <fieldset key={it.id} className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
          <legend className="sr-only">Pregunta {it.id}</legend>
          <p className="text-sm font-medium">{it.id}. {it.question}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(['si', 'no', 'nose'] as NaranjoAnswer[]).map((a) => (
              <label key={a} className={cn('flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-sm ring-1', answers[it.id] === a ? 'bg-white ring-brand-500 dark:bg-ink-900' : 'ring-slate-200 dark:ring-white/10')}>
                <input type="radio" name={`n-${it.id}`} checked={answers[it.id] === a} onChange={() => setAnswers({ ...answers, [it.id]: a })} />
                {a === 'si' ? 'Sí' : a === 'no' ? 'No' : 'No se sabe'} <span className="text-xs text-slate-400">({it.scores[a] > 0 ? '+' : ''}{it.scores[a]})</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="sticky bottom-20 rounded-2xl bg-white p-4 shadow-lift ring-1 ring-slate-200 dark:bg-ink-800 dark:ring-white/10 lg:bottom-4">
        <div className="flex flex-wrap items-center gap-3"><p className="text-2xl font-semibold tabular-nums">{r.score} puntos</p><Badge tone={CAT_TONE[r.category]}>Causalidad {r.category}</Badge>{!r.complete && <span className="text-xs text-slate-500">{Object.keys(answers).length}/10 respondidas</span>}</div>
        <p className="mt-1 text-xs text-slate-500">≥ 9 definida · 5–8 probable · 1–4 posible · ≤ 0 dudosa (Naranjo et al., 1981).</p>
      </div>
    </div>
  );
}

export default function PharmacovigilancePage() {
  const [tab, setTab] = useState<'naranjo' | 'notificacion' | 'registro'>('naranjo');
  const [answers, setAnswers] = useState<Record<number, NaranjoAnswer>>({});
  const lab = useLab();
  const [form, setForm] = useState<Omit<PvReport, 'id' | 'createdAt'>>({ patientAlias: 'Paciente ficticio A', age: 45, sex: 'F', suspectDrug: '', concomitant: '', event: '', onset: '', outcome: 'desconocido', seriousness: 'no-grave', notes: '' });
  const [saved, setSaved] = useState(false);
  const errors = { suspectDrug: !form.suspectDrug.trim() ? 'Obligatorio' : undefined, event: !form.event.trim() ? 'Obligatorio' : undefined };
  const r = naranjoScore(answers);
  const ref = REFERENCE_MAP.get('naranjo-1981');

  return (
    <div>
      <PageHeader icon={<ShieldAlert className="h-5 w-5" />} eyebrow="Experiencia C · Clínica" title="Farmacovigilancia" subtitle="Evaluación de causalidad con el algoritmo de Naranjo y formulario educativo de notificación." />
      <Notice tone="danger" className="mb-4" title="Formulario educativo: no se transmite">Nada de lo que escribas aquí se envía a ninguna autoridad ni servidor. Se guarda solo en este dispositivo. Para notificar una reacción real, utiliza el sistema oficial de farmacovigilancia de tu país (en Ecuador, ARCSA). No introduzcas datos que identifiquen a personas reales.</Notice>
      <Tabs label="Secciones de farmacovigilancia" value={tab} onChange={setTab} tabs={[{ value: 'naranjo', label: 'Algoritmo de Naranjo' }, { value: 'notificacion', label: 'Notificación educativa' }, { value: 'registro', label: `Registro local (${lab.pvReports.length})` }]} />
      {tab === 'naranjo' && <div className="max-w-3xl"><Naranjo answers={answers} setAnswers={setAnswers} />{ref && <p className="mt-3 text-xs text-slate-500">Fuente: {ref.title}</p>}</div>}
      {tab === 'notificacion' && (
        <Card className="max-w-3xl">
          <SectionTitle>Notificación de sospecha de reacción adversa (simulada)</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Alias del paciente ficticio" value={form.patientAlias} onChange={(e) => setForm({ ...form, patientAlias: e.target.value })} maxLength={80} />
            <Field label="Edad" type="number" min={0} max={120} value={form.age} onChange={(e) => setForm({ ...form, age: Number(e.target.value) })} />
            <SelectField label="Sexo" value={form.sex} onChange={(v) => setForm({ ...form, sex: v as 'F' })} options={[{ value: 'F', label: 'Mujer' }, { value: 'M', label: 'Hombre' }, { value: 'X', label: 'No consta' }]} />
            <Field className="sm:col-span-2" label="Medicamento sospechoso" value={form.suspectDrug} onChange={(e) => setForm({ ...form, suspectDrug: e.target.value })} error={saved ? errors.suspectDrug : undefined} maxLength={80} />
            <Field label="Fecha de inicio (ficticia)" type="date" value={form.onset} onChange={(e) => setForm({ ...form, onset: e.target.value })} />
            <Field className="sm:col-span-3" label="Medicación concomitante" value={form.concomitant} onChange={(e) => setForm({ ...form, concomitant: e.target.value })} maxLength={200} />
            <div className="sm:col-span-3"><label htmlFor="pv-event" className="label mb-1 block">Descripción del evento</label><textarea id="pv-event" className="input h-24" value={form.event} onChange={(e) => setForm({ ...form, event: e.target.value })} maxLength={600} />{saved && errors.event && <p className="mt-1 text-xs text-rose-600">Obligatorio</p>}</div>
            <SelectField label="Gravedad" value={form.seriousness} onChange={(v) => setForm({ ...form, seriousness: v as 'grave' })} options={[{ value: 'no-grave', label: 'No grave' }, { value: 'grave', label: 'Grave' }]} />
            <SelectField label="Desenlace" value={form.outcome} onChange={(v) => setForm({ ...form, outcome: v as PvReport['outcome'] })} options={[{ value: 'recuperado', label: 'Recuperado' }, { value: 'en-recuperacion', label: 'En recuperación' }, { value: 'no-recuperado', label: 'No recuperado' }, { value: 'secuelas', label: 'Con secuelas' }, { value: 'desconocido', label: 'Desconocido' }]} />
            <Stat label="Causalidad (pestaña Naranjo)" value={Object.keys(answers).length ? `${r.score} · ${r.category}` : 'Sin evaluar'} />
          </div>
          <Button className="mt-4" onClick={() => { setSaved(true); if (errors.suspectDrug || errors.event) return; lab.addPvReport({ ...form, naranjoScore: Object.keys(answers).length ? r.score : undefined, naranjoCategory: Object.keys(answers).length ? r.category : undefined }); setTab('registro'); setSaved(false); setForm({ ...form, suspectDrug: '', event: '', concomitant: '', notes: '' }); }}>Guardar en el registro local</Button>
        </Card>
      )}
      {tab === 'registro' && (
        <div className="space-y-3">
          {lab.pvReports.length === 0 ? <Notice>Aún no hay notificaciones guardadas.</Notice> : <>
            <Button variant="secondary" size="sm" onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(lab.pvReports, null, 2)], { type: 'application/json' })); a.download = 'notificaciones-educativas.json'; a.click(); }}><Download className="h-4 w-4" /> Exportar JSON</Button>
            {lab.pvReports.map((p) => (
              <Card key={p.id} as="article">
                <div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{p.suspectDrug}</p><Badge tone={p.seriousness === 'grave' ? 'rose' : 'slate'}>{p.seriousness}</Badge>{p.naranjoCategory && <Badge tone={CAT_TONE[p.naranjoCategory as keyof typeof CAT_TONE] ?? 'slate'}>Naranjo {p.naranjoScore} · {p.naranjoCategory}</Badge>}<span className="ml-auto text-xs text-slate-500">{dateEs(p.createdAt.slice(0, 10))}</span><button type="button" aria-label="Eliminar notificación" onClick={() => lab.removePvReport(p.id)}><Trash2 className="h-4 w-4" /></button></div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{p.patientAlias}, {p.age} años · {p.event}</p>
              </Card>
            ))}
          </>}
        </div>
      )}
    </div>
  );
}
