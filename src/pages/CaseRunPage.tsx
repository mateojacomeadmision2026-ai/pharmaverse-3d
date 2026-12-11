import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, UserRound, FlaskRound, Search, CheckCircle2, XCircle } from 'lucide-react';
import { Card, Badge, Button, Notice, SectionTitle, Stat } from '@/components/ui';
import { CASE_MAP } from '@/data/cases/cases';
import { REFERENCE_MAP } from '@/data/references/references';
import { evaluateCase, type CaseEvaluation } from '@/engines/caseEvaluationEngine';
import { useProgress } from '@/stores/progressStore';
import { cn } from '@/lib/cn';
import NotFoundPage from './NotFoundPage';

export default function CaseRunPage() {
  const { id = '' } = useParams();
  const c = CASE_MAP.get(id);
  const recordCase = useProgress((s) => s.recordCase);
  const [requested, setRequested] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [just, setJust] = useState('');
  const [ev, setEv] = useState<CaseEvaluation | null>(null);
  if (!c) return <NotFoundPage />;
  const words = just.trim() ? just.trim().split(/\s+/).length : 0;

  const choose = (qid: string, oid: string, multiple?: boolean) => setAnswers((a) => {
    const cur = a[qid] ?? [];
    return { ...a, [qid]: multiple ? (cur.includes(oid) ? cur.filter((x) => x !== oid) : [...cur, oid]) : [oid] };
  });
  const submit = () => {
    const r = evaluateCase(c, { answers, requested, justification: just });
    setEv(r);
    recordCase(c.id, r.score, r.max);
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };
  const reset = () => { setEv(null); setAnswers({}); setRequested([]); setJust(''); };

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/casos" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"><ArrowLeft className="h-4 w-4" /> Casos</Link>
      <div className="mb-2 flex flex-wrap gap-1.5"><Badge tone="emerald">{c.specialty}</Badge><Badge>Nivel {c.level}</Badge><Badge tone="amber">Paciente ficticio</Badge></div>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">{c.title}</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-300">Objetivo: {c.objective}</p>

      {ev && (
        <Card className="mt-5 ring-2 ring-brand-500">
          <SectionTitle>Resultado</SectionTitle>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Puntuación" value={`${ev.score}/${ev.max}`} tone={ev.score / ev.max >= 0.8 ? 'good' : 'warn'} />
            <Stat label="Información pertinente" value={`${ev.infoScore}/${ev.infoMax}`} />
            <Stat label="Preguntas correctas" value={`${ev.perQuestion.filter((p) => p.correct).length}/${ev.perQuestion.length}`} />
            <Stat label="Justificación" value={ev.justificationOk ? 'Adecuada' : 'Insuficiente'} tone={ev.justificationOk ? 'good' : 'warn'} />
          </div>
          {ev.messages.map((m) => <Notice key={m} tone="warn" className="mt-2">{m}</Notice>)}
          <SectionTitle>Puntos clave</SectionTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm">{c.takeaways.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="mt-3 text-xs text-slate-500">Fuentes de consulta: {c.referenceIds.map((r) => REFERENCE_MAP.get(r)?.title).filter(Boolean).join(' · ')}</p>
          <Button className="mt-4" variant="secondary" onClick={reset}>Reintentar el caso</Button>
        </Card>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Card>
          <SectionTitle><span className="flex items-center gap-2"><UserRound className="h-4 w-4" /> Paciente</span></SectionTitle>
          <p className="font-medium">{c.patient.name}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">{c.patient.age} años · {c.patient.sex === 'F' ? 'Mujer' : 'Hombre'}{c.patient.weightKg ? ` · ${c.patient.weightKg} kg` : ''}</p>
          <p className="mt-2 text-sm"><strong>Alergias:</strong> {c.patient.allergies.join(', ') || 'Ninguna conocida'}</p>
          <p className="text-sm"><strong>Condiciones:</strong> {c.patient.conditions.join(', ')}</p>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">{c.history}</p>
        </Card>
        <Card>
          <SectionTitle>Medicación y laboratorio</SectionTitle>
          <ul className="space-y-1 text-sm">{c.medications.map((m) => <li key={m.name}>{m.drugId ? <Link className="text-brand-600 hover:underline dark:text-brand-300" to={`/atlas/${m.drugId}`}>{m.name}</Link> : m.name} <span className="text-slate-500">— {m.regimen}</span></li>)}</ul>
          {c.labs.length > 0 && <table className="mt-3 w-full text-sm"><thead><tr className="text-left text-xs text-slate-500"><th>Prueba</th><th>Valor</th><th>Referencia</th></tr></thead><tbody>{c.labs.map((l) => <tr key={l.name} className="border-t border-slate-200/70 dark:border-white/10"><td className="py-1">{l.name}</td><td className={cn(l.flag === 'alto' && 'font-semibold text-rose-600', l.flag === 'bajo' && 'font-semibold text-amber-600')}>{l.value} {l.flag && l.flag !== 'normal' && <span className="text-xs">({l.flag})</span>}</td><td className="text-slate-500">{l.reference}</td></tr>)}</tbody></table>}
        </Card>
      </div>

      <Card className="mt-4">
        <SectionTitle hint="Solicita solo lo pertinente"><span className="flex items-center gap-2"><Search className="h-4 w-4" /> Solicitar información</span></SectionTitle>
        <div className="grid gap-2 sm:grid-cols-2">
          {c.infoRequests.map((r) => {
            const open = requested.includes(r.id);
            return (
              <div key={r.id} className={cn('rounded-xl p-3 text-sm ring-1', open ? 'bg-slate-50 ring-slate-300 dark:bg-white/5 dark:ring-white/20' : 'ring-slate-200 dark:ring-white/10')}>
                <div className="flex items-center justify-between gap-2"><span className="font-medium">{r.label}</span>{!open && <Button size="sm" variant="secondary" disabled={!!ev} onClick={() => setRequested((x) => [...x, r.id])}><FlaskRound className="h-3.5 w-3.5" /> Solicitar</Button>}</div>
                {open && <p className="mt-1 text-slate-700 dark:text-slate-200">{r.result}</p>}
                {ev && <p className="mt-1 text-xs">{r.relevant ? <span className="text-emerald-600">Pertinente</span> : <span className="text-slate-500">No pertinente</span>}</p>}
              </div>
            );
          })}
        </div>
      </Card>

      {c.questions.map((q, qi) => {
        const pq = ev?.perQuestion.find((p) => p.questionId === q.id);
        return (
          <Card key={q.id} className="mt-4">
            <p className="font-medium">{qi + 1}. {q.prompt} {q.multiple && <Badge>Varias respuestas</Badge>}</p>
            <div className="mt-3 grid gap-2">
              {q.options.map((o) => {
                const chosen = answers[q.id]?.includes(o.id);
                return (
                  <label key={o.id} className={cn('flex cursor-pointer items-start gap-2 rounded-xl px-3 py-2.5 text-sm ring-1', ev ? (o.correct ? 'ring-emerald-400' : chosen ? 'ring-rose-400' : 'ring-slate-200 dark:ring-white/10') : chosen ? 'ring-brand-500' : 'ring-slate-200 dark:ring-white/10')}>
                    <input type={q.multiple ? 'checkbox' : 'radio'} name={`${c.id}-${q.id}`} checked={!!chosen} disabled={!!ev} onChange={() => choose(q.id, o.id, q.multiple)} className="mt-0.5" />
                    <span><span>{o.text}</span>{ev && (chosen || o.correct) && <span className="mt-1 block text-xs text-slate-600 dark:text-slate-300">{o.correct ? <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-emerald-500" /> : <XCircle className="mr-1 inline h-3.5 w-3.5 text-rose-500" />}{o.feedback}</span>}</span>
                  </label>
                );
              })}
            </div>
            {pq && <p className="mt-2 text-xs text-slate-500">Crédito: {Math.round(pq.credit * 100)} %</p>}
          </Card>
        );
      })}

      <Card className="mt-4">
        <label htmlFor="just" className="font-medium">Justificación de tu intervención</label>
        <textarea id="just" className="input mt-2 h-28" value={just} disabled={!!ev} onChange={(e) => setJust(e.target.value)} maxLength={1500} placeholder="Explica qué datos consideraste y por qué tomas esa decisión (mínimo ~12 palabras)." />
        <p className="mt-1 text-xs text-slate-500">{words} palabras</p>
        {!ev && <Button className="mt-3" onClick={submit} disabled={c.questions.some((q) => !answers[q.id]?.length)}>Enviar y evaluar</Button>}
      </Card>
    </div>
  );
}
