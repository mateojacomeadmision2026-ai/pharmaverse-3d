import { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { GitCompareArrows, Plus, X, Search, HelpCircle } from 'lucide-react';
import { PageHeader, Card, Badge, Notice, SectionTitle, Button, Tabs, Verification } from '@/components/ui';
import { MONOGRAPHS, MONOGRAPH_MAP } from '@/data/drugs/monographs';
import { INTERACTIONS } from '@/data/interactions/interactions';
import { checkAll, type PairStatus } from '@/engines/interactionEngine';
import { normalize } from '@/lib/text';
import { createRng } from '@/lib/rng';

const STATUS: Record<PairStatus, { label: string; tone: 'rose' | 'slate' | 'amber' }> = {
  documentada: { label: 'Interacción documentada', tone: 'rose' },
  'no-evaluada': { label: 'No evaluada en esta base', tone: 'slate' },
  'informacion-insuficiente': { label: 'Información insuficiente', tone: 'amber' },
};

function Detective() {
  const [params] = useSearchParams();
  const [list, setList] = useState<string[]>(() => [params.get('a'), params.get('b')].filter((x): x is string => !!x && MONOGRAPH_MAP.has(x)));
  const [q, setQ] = useState('');
  const [custom, setCustom] = useState('');
  const suggestions = useMemo(() => { const n = normalize(q); return n ? MONOGRAPHS.filter((m) => normalize(`${m.dci} ${m.inn}`).includes(n) && !list.includes(m.id)).slice(0, 6) : []; }, [q, list]);
  const results = useMemo(() => checkAll(list), [list]);
  return (
    <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
      <Card className="h-fit">
        <SectionTitle hint="Hasta 8">Medicación a revisar</SectionTitle>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input aria-label="Añadir principio activo" className="input pl-9" placeholder="Escribe un principio activo…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {suggestions.length > 0 && <ul className="mt-1 rounded-xl ring-1 ring-slate-200 dark:ring-white/10">{suggestions.map((m) => <li key={m.id}><button type="button" className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-white/5" onClick={() => { if (list.length < 8) setList((l) => [...l, m.id]); setQ(''); }}><Plus className="h-4 w-4" /> {m.dci}</button></li>)}</ul>}
        <div className="mt-3 flex flex-wrap gap-2">
          {list.map((id) => <span key={id} className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-800 dark:bg-brand-500/15 dark:text-brand-100">{MONOGRAPH_MAP.get(id)?.dci ?? id}<button type="button" aria-label={`Quitar ${MONOGRAPH_MAP.get(id)?.dci ?? id}`} onClick={() => setList((l) => l.filter((x) => x !== id))}><X className="h-3.5 w-3.5" /></button></span>)}
          {!list.length && <p className="text-sm text-slate-500">Añade al menos dos principios activos.</p>}
        </div>
        <div className="mt-4 border-t border-slate-200 pt-3 dark:border-white/10">
          <label htmlFor="custom-drug" className="label mb-1 block">Sustancia fuera del atlas</label>
          <div className="flex gap-2"><input id="custom-drug" className="input" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Ej.: hierba de San Juan" maxLength={40} /><Button variant="secondary" onClick={() => { if (custom.trim() && list.length < 8) { setList((l) => [...l, `x:${custom.trim()}`]); setCustom(''); } }}>Añadir</Button></div>
          <p className="mt-1 text-xs text-slate-500">Se evaluará como «información insuficiente»: la base local no la contiene.</p>
        </div>
      </Card>
      <div className="min-w-0 space-y-3">
        <Notice tone="warn" title="La ausencia de alerta no significa seguridad">Esta base educativa contiene {INTERACTIONS.length} interacciones curadas. Una combinación «no evaluada» debe verificarse en fuentes profesionales actualizadas.</Notice>
        {list.length >= 2 && results.map((r) => {
          const st = STATUS[r.status];
          const name = (id: string) => MONOGRAPH_MAP.get(id)?.dci ?? id.replace(/^x:/, '');
          return (
            <Card key={`${r.a}-${r.b}`} as="article">
              <div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{name(r.a)} + {name(r.b)}</p><Badge tone={st.tone}>{st.label}</Badge>{r.interaction && <Badge tone={r.interaction.relevance === 'alta' ? 'rose' : r.interaction.relevance === 'moderada' ? 'amber' : 'slate'}>Relevancia {r.interaction.relevance}</Badge>}{r.interaction && <Badge>{r.interaction.mechanism}</Badge>}</div>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">{r.note}</p>
              {r.interaction && <>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{r.interaction.explanation}</p>
                {r.interaction.context.length > 0 && <ul className="mt-2 list-disc pl-5 text-sm text-slate-600 dark:text-slate-300">{r.interaction.context.map((c) => <li key={c}>{c}</li>)}</ul>}
                <div className="mt-2"><Verification status={r.interaction.verification} /></div>
              </>}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Quiz() {
  const [seed, setSeed] = useState(1);
  const [ans, setAns] = useState<PairStatus | null>(null);
  const pair = useMemo(() => {
    const rng = createRng(seed * 104729);
    if (rng.next() < 0.6) { const i = rng.pick(INTERACTIONS); return { a: i.drugs[0], b: i.drugs[1] }; }
    const a = rng.pick(MONOGRAPHS).id; let b = rng.pick(MONOGRAPHS).id; if (b === a) b = MONOGRAPHS[0]!.id === a ? MONOGRAPHS[1]!.id : MONOGRAPHS[0]!.id;
    return { a, b };
  }, [seed]);
  const res = checkAll([pair.a, pair.b])[0]!;
  return (
    <Card>
      <SectionTitle hint={`Caso ${seed}`}>¿Qué devolvería la base de datos?</SectionTitle>
      <p className="text-lg font-medium">{MONOGRAPH_MAP.get(pair.a)?.dci} + {MONOGRAPH_MAP.get(pair.b)?.dci}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {(['documentada', 'no-evaluada'] as PairStatus[]).map((s) => <Button key={s} variant={ans === s ? 'primary' : 'secondary'} onClick={() => setAns(s)} disabled={!!ans}>{STATUS[s].label}</Button>)}
      </div>
      {ans && <Notice className="mt-3" tone={ans === res.status ? 'success' : 'warn'} title={ans === res.status ? 'Correcto' : `Respuesta: ${STATUS[res.status].label}`}>{res.interaction ? `${res.interaction.summary} ${res.interaction.explanation}` : res.note}</Notice>}
      {ans && <Button className="mt-3" onClick={() => { setSeed((s) => s + 1); setAns(null); }}>Siguiente</Button>}
    </Card>
  );
}

export default function InteractionsPage() {
  const [tab, setTab] = useState<'detective' | 'catalogo' | 'quiz'>('detective');
  return (
    <div>
      <PageHeader icon={<GitCompareArrows className="h-5 w-5" />} eyebrow="Experiencia C · Clínica" title="Detective de interacciones" subtitle="Tres estados explícitos: documentada, no evaluada e información insuficiente." />
      <Tabs label="Secciones de interacciones" value={tab} onChange={setTab} tabs={[{ value: 'detective', label: 'Detective' }, { value: 'catalogo', label: `Base curada (${INTERACTIONS.length})` }, { value: 'quiz', label: 'Práctica' }]} />
      {tab === 'detective' && <Detective />}
      {tab === 'catalogo' && (
        <div className="grid gap-3 md:grid-cols-2">
          {INTERACTIONS.map((i) => (
            <Card key={i.id} as="article">
              <div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{i.drugs.map((d) => MONOGRAPH_MAP.get(d)?.dci).join(' + ')}</p><Badge tone={i.relevance === 'alta' ? 'rose' : i.relevance === 'moderada' ? 'amber' : 'slate'}>{i.relevance}</Badge></div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{i.summary}</p>
              <Link to={`/interacciones?a=${i.drugs[0]}&b=${i.drugs[1]}`} onClick={() => setTab('detective')} className="mt-2 inline-flex items-center gap-1 text-sm text-brand-600 dark:text-brand-300"><HelpCircle className="h-4 w-4" /> Analizar</Link>
            </Card>
          ))}
        </div>
      )}
      {tab === 'quiz' && <Quiz />}
    </div>
  );
}
