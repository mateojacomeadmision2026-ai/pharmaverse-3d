import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Stethoscope, CheckCircle2, XCircle } from 'lucide-react';
import { PageHeader, Card, Tabs, Notice, Button, Badge, SectionTitle, Stat, Segmented } from '@/components/ui';
import { cockcroftGault } from '@/engines/calculatorEngine';
import { MONOGRAPH_MAP } from '@/data/drugs/monographs';
import { fmt } from '@/lib/format';
import { cn } from '@/lib/cn';

type Discrepancy = 'sin-discrepancia' | 'omision' | 'duplicidad' | 'interaccion' | 'dosis-distinta';
const DISC_LABELS: Record<Discrepancy, string> = {
  'sin-discrepancia': 'Sin discrepancia',
  omision: 'Omisión no justificada',
  duplicidad: 'Duplicidad terapéutica',
  interaccion: 'Interacción relevante',
  'dosis-distinta': 'Diferencia de pauta',
};

interface RecLine { drug: string; home: string; hospital: string; expected: Discrepancy; why: string }
interface RecCase { id: string; patient: string; context: string; lines: RecLine[] }

const REC_CASES: RecCase[] = [
  {
    id: 'rec-1', patient: 'Paciente ficticio P-201 · 74 años', context: 'Ingreso por neumonía. Se compara la medicación domiciliaria con las órdenes de ingreso.',
    lines: [
      { drug: 'Enalapril', home: '10 mg cada 12 h', hospital: '10 mg cada 12 h', expected: 'sin-discrepancia', why: 'Coinciden el principio activo y la pauta.' },
      { drug: 'Levotiroxina', home: '50 µg al día en ayunas', hospital: '—', expected: 'omision', why: 'Tratamiento crónico ausente en las órdenes sin justificación documentada.' },
      { drug: 'Omeprazol + esomeprazol', home: 'Omeprazol 20 mg/día', hospital: 'Omeprazol 20 mg/día y esomeprazol 40 mg/día', expected: 'duplicidad', why: 'Dos inhibidores de la bomba de protones a la vez.' },
      { drug: 'Claritromicina', home: '—', hospital: '500 mg cada 12 h', expected: 'interaccion', why: 'El paciente toma simvastatina en casa (continuada): la claritromicina inhibe CYP3A4 y aumenta el riesgo de miopatía.' },
      { drug: 'Simvastatina', home: '20 mg por la noche', hospital: '20 mg por la noche', expected: 'sin-discrepancia', why: 'Misma pauta; el problema está en la combinación con claritromicina, ya señalada.' },
    ],
  },
  {
    id: 'rec-2', patient: 'Paciente ficticio P-202 · 68 años', context: 'Alta hospitalaria tras descompensación de insuficiencia cardíaca.',
    lines: [
      { drug: 'Furosemida', home: '40 mg/día', hospital: '40 mg cada 12 h', expected: 'dosis-distinta', why: 'Cambio de pauta: puede ser intencionado, pero debe estar documentado y comunicado al paciente.' },
      { drug: 'Espironolactona + enalapril', home: 'Enalapril 10 mg/12 h', hospital: 'Enalapril 10 mg/12 h y espironolactona 25 mg/día', expected: 'interaccion', why: 'IECA + antagonista de aldosterona: riesgo de hiperpotasemia; requiere vigilancia de potasio y función renal.' },
      { drug: 'Metoprolol', home: '50 mg cada 12 h', hospital: '50 mg cada 12 h', expected: 'sin-discrepancia', why: 'Sin cambios.' },
      { drug: 'Ibuprofeno', home: '400 mg si dolor (automedicación)', hospital: '—', expected: 'sin-discrepancia', why: 'Suspensión adecuada: los AINE pueden empeorar la insuficiencia cardíaca. Debe informarse al paciente (discrepancia justificada).' },
    ],
  },
];

const RENAL_PATIENTS = [
  { id: 'R-1', label: 'Paciente ficticio R-1 · mujer, 82 años, 54 kg, Cr 1,4 mg/dL', age: 82, weight: 54, scr: 1.4, sex: 'F' as const, drugs: ['metformina', 'enalapril', 'paracetamol', 'digoxina'] },
  { id: 'R-2', label: 'Paciente ficticio R-2 · hombre, 45 años, 80 kg, Cr 0,9 mg/dL', age: 45, weight: 80, scr: 0.9, sex: 'M' as const, drugs: ['losartan', 'atorvastatina', 'amoxicilina'] },
  { id: 'R-3', label: 'Paciente ficticio R-3 · hombre, 70 años, 68 kg, Cr 2,3 mg/dL', age: 70, weight: 68, scr: 2.3, sex: 'M' as const, drugs: ['morfina', 'ibuprofeno', 'espironolactona', 'omeprazol'] },
];

function mentionsRenal(id: string): string[] {
  const d = MONOGRAPH_MAP.get(id);
  if (!d) return [];
  return [...d.precautions, ...d.contraindications, d.pkSummary.elimination ?? ''].filter((t) => /renal|riñ/i.test(t));
}

function Reconciliation() {
  const [ci, setCi] = useState(0);
  const c = REC_CASES[ci]!;
  const [ans, setAns] = useState<Record<number, Discrepancy>>({});
  const [checked, setChecked] = useState(false);
  const score = c.lines.filter((l, i) => ans[i] === l.expected).length;
  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Segmented label="Caso de conciliación" value={c.id} onChange={(v) => { setCi(REC_CASES.findIndex((x) => x.id === v)); setAns({}); setChecked(false); }} options={REC_CASES.map((x, i) => ({ value: x.id, label: `Caso ${i + 1}` }))} />
      </div>
      <p className="font-semibold">{c.patient}</p>
      <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">{c.context}</p>
      <div className="space-y-3">
        {c.lines.map((l, i) => (
          <div key={i} className={cn('rounded-xl p-3 ring-1', checked ? (ans[i] === l.expected ? 'ring-emerald-400' : 'ring-rose-400') : 'ring-slate-200 dark:ring-white/10')}>
            <div className="grid gap-1 text-sm sm:grid-cols-3"><p className="font-medium">{l.drug}</p><p><span className="label">Domicilio</span><br />{l.home}</p><p><span className="label">Órdenes</span><br />{l.hospital}</p></div>
            <label className="mt-2 block text-xs text-slate-500" htmlFor={`rec-${c.id}-${i}`}>Clasificación</label>
            <select id={`rec-${c.id}-${i}`} className="input mt-1" disabled={checked} value={ans[i] ?? ''} onChange={(e) => setAns((a) => ({ ...a, [i]: e.target.value as Discrepancy }))}>
              <option value="">Selecciona…</option>
              {Object.entries(DISC_LABELS).map(([v, lab]) => <option key={v} value={v}>{lab}</option>)}
            </select>
            {checked && <p className="mt-2 flex gap-1.5 text-sm">{ans[i] === l.expected ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" /> : <XCircle className="h-4 w-4 shrink-0 text-rose-500" />}<span><strong>{DISC_LABELS[l.expected]}.</strong> {l.why}</span></p>}
          </div>
        ))}
      </div>
      {!checked ? <Button className="mt-4" onClick={() => setChecked(true)} disabled={Object.keys(ans).length < c.lines.length}>Comprobar conciliación</Button> : (
        <div className="mt-4 flex flex-wrap items-center gap-3"><Badge tone={score === c.lines.length ? 'emerald' : 'amber'}>{score}/{c.lines.length} correctas</Badge><Button variant="secondary" onClick={() => { setAns({}); setChecked(false); }}>Reintentar</Button></div>
      )}
    </Card>
  );
}

function RenalFunction() {
  const [pid, setPid] = useState(RENAL_PATIENTS[0]!.id);
  const p = RENAL_PATIENTS.find((x) => x.id === pid)!;
  const cg = useMemo(() => cockcroftGault(p.age, p.weight, p.scr, p.sex), [p]);
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
      <Card>
        <Segmented label="Paciente" value={pid} onChange={setPid} options={RENAL_PATIENTS.map((x) => ({ value: x.id, label: x.id }))} />
        <p className="mt-3 text-sm">{p.label}</p>
        <div className="mt-3 grid grid-cols-2 gap-3"><Stat label="CrCl estimado (Cockcroft–Gault)" value={`${fmt(cg.value, 3)} mL/min`} tone={cg.value < 30 ? 'bad' : cg.value < 60 ? 'warn' : 'good'} /><Stat label="Peso utilizado" value={`${p.weight} kg (real)`} /></div>
        <ol className="mt-3 space-y-1 text-sm font-mono text-slate-600 dark:text-slate-300">{cg.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        <Notice className="mt-3" tone="warn">{cg.check} Las decisiones de ajuste corresponden al equipo clínico con la ficha técnica oficial; aquí no se calculan dosis.</Notice>
      </Card>
      <Card>
        <SectionTitle hint="Texto de precauciones de las monografías del atlas">Medicamentos que requieren atención renal</SectionTitle>
        <ul className="space-y-3">
          {p.drugs.map((id) => { const d = MONOGRAPH_MAP.get(id); const notes = mentionsRenal(id); return (
            <li key={id} className="rounded-xl p-3 ring-1 ring-slate-200 dark:ring-white/10">
              <div className="flex items-center justify-between gap-2"><Link className="font-medium text-brand-600 hover:underline dark:text-brand-300" to={`/atlas/${id}`}>{d?.dci ?? id}</Link>{notes.length ? <Badge tone="amber">Revisar función renal</Badge> : <Badge tone="slate">Sin alerta renal en la monografía</Badge>}</div>
              {notes.length > 0 && <ul className="mt-1 list-disc pl-5 text-sm text-slate-600 dark:text-slate-300">{notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
            </li>
          ); })}
        </ul>
      </Card>
    </div>
  );
}

export default function ClinicalPharmacyPage() {
  const [tab, setTab] = useState<'conciliacion' | 'renal' | 'seguimiento'>('conciliacion');
  return (
    <div>
      <PageHeader icon={<Stethoscope className="h-5 w-5" />} eyebrow="Farmacia clínica" title="Farmacia clínica" subtitle="Conciliación de la medicación, función renal y seguimiento farmacoterapéutico con pacientes ficticios." />
      <Notice className="mb-4" tone="warn">Pacientes, órdenes y valores son ficticios. Ninguna salida constituye recomendación clínica.</Notice>
      <Tabs label="Secciones" value={tab} onChange={setTab} tabs={[{ value: 'conciliacion', label: 'Conciliación' }, { value: 'renal', label: 'Función renal' }, { value: 'seguimiento', label: 'Seguimiento' }]} />
      {tab === 'conciliacion' && <Reconciliation />}
      {tab === 'renal' && <RenalFunction />}
      {tab === 'seguimiento' && (
        <div className="grid gap-3 md:grid-cols-2">
          {[
            ['Necesidad', '¿El paciente necesita cada medicamento? ¿Hay un problema de salud sin tratar?'],
            ['Efectividad', '¿Se alcanzan los objetivos terapéuticos? ¿La dosis y la pauta son apropiadas?'],
            ['Seguridad', '¿Aparecen efectos adversos o interacciones? ¿Hay contraindicaciones?'],
            ['Adherencia', '¿El paciente toma la medicación como se acordó? ¿Comprende su tratamiento?'],
          ].map(([t, d]) => <Card key={t} as="article"><p className="font-semibold">{t}</p><p className="text-sm text-slate-600 dark:text-slate-300">{d}</p></Card>)}
          <Card className="md:col-span-2"><p className="text-sm">Practica este razonamiento con los <Link className="text-brand-600 underline dark:text-brand-300" to="/casos">casos clínicos</Link>, el <Link className="text-brand-600 underline dark:text-brand-300" to="/hospital">hospital virtual</Link> y el <Link className="text-brand-600 underline dark:text-brand-300" to="/interacciones">detective de interacciones</Link>.</p></Card>
        </div>
      )}
    </div>
  );
}
