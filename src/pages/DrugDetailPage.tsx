import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Star, Atom, ExternalLink, GitCompareArrows } from 'lucide-react';
import { Card, Badge, Notice, SectionTitle, Verification } from '@/components/ui';
import { MONOGRAPH_MAP } from '@/data/drugs/monographs';
import { CATEGORY_LABELS, FAMILY_MAP } from '@/data/drugs/families';
import { REFERENCE_MAP, dailyMedSearchUrl, pubChemUrl, atcUrl } from '@/data/references/references';
import { INTERACTIONS } from '@/data/interactions/interactions';
import { useProgress } from '@/stores/progressStore';
import { dateEs } from '@/lib/format';
import { cn } from '@/lib/cn';
import NotFoundPage from './NotFoundPage';

function List({ items }: { items: string[] }) {
  if (!items.length) return <p className="text-sm text-slate-500">No documentado en esta versión.</p>;
  return <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-200">{items.map((i) => <li key={i}>{i}</li>)}</ul>;
}

export default function DrugDetailPage() {
  const { id = '' } = useParams();
  const d = MONOGRAPH_MAP.get(id);
  const fav = useProgress((s) => s.favorites.includes(id));
  const toggle = useProgress((s) => s.toggleFavorite);
  if (!d) return <NotFoundPage />;
  const inter = INTERACTIONS.filter((i) => i.drugs.includes(d.id));
  const pk = d.pkSummary;

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/atlas" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"><ArrowLeft className="h-4 w-4" /> Atlas</Link>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap gap-1.5"><Badge tone="pharma">{CATEGORY_LABELS[d.category]}</Badge><Badge>{FAMILY_MAP.get(d.familyId)?.name}</Badge><Verification status={d.verification} /></div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">{d.dci}</h1>
          <p className="text-slate-500 dark:text-slate-400">DCI en inglés: {d.inn}{d.atc?.length ? ` · ATC ${d.atc.join(', ')}` : ''}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => toggle(d.id)} aria-pressed={fav} className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-3 text-sm ring-1 ring-slate-200 dark:bg-ink-800 dark:ring-white/10"><Star className={cn('h-4 w-4', fav && 'fill-amber-400 text-amber-400')} /> {fav ? 'Favorito' : 'Añadir a favoritos'}</button>
          {d.moleculeId && <Link to={`/laboratorio-molecular?m=${d.moleculeId}`} className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-3 text-sm font-medium text-white"><Atom className="h-4 w-4" /> Ver en 3D</Link>}
        </div>
      </header>
      <Notice tone="info" className="mb-5">Monografía educativa sin pautas de dosificación. Revisión editorial registrada el {dateEs(d.reviewedAt)}; verifica cualquier dato en la ficha técnica oficial vigente.</Notice>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="md:col-span-2"><SectionTitle>Mecanismo de acción</SectionTitle><p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">{d.mechanism}</p><p className="mt-2 text-sm text-slate-500">Dianas: {d.targets.join('; ')}</p></Card>
        <Card><SectionTitle>Indicaciones generales</SectionTitle><List items={d.indications} /></Card>
        <Card><SectionTitle>Formas y vías</SectionTitle><List items={d.dosageForms} /><p className="mt-2 text-sm text-slate-500">Vías: {d.routes.join(', ')}</p></Card>
        <Card className="md:col-span-2">
          <SectionTitle>Farmacocinética (resumen)</SectionTitle>
          <dl className="grid gap-3 sm:grid-cols-2">
            {([['Absorción', pk.absorption], ['Distribución', pk.distribution], ['Metabolismo', pk.metabolism], ['Eliminación', pk.elimination], ['Semivida aproximada', pk.halfLife]] as const).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-slate-50 p-3 dark:bg-white/5"><dt className="text-xs text-slate-500">{k}</dt><dd className="text-sm text-slate-800 dark:text-slate-100">{v ?? 'No documentado en esta versión.'}</dd></div>
            ))}
          </dl>
        </Card>
        <Card className="md:col-span-2"><SectionTitle>Farmacodinamia</SectionTitle><p className="text-sm text-slate-700 dark:text-slate-200">{d.pdSummary}</p></Card>
        <Card><SectionTitle>Efectos adversos</SectionTitle><List items={d.adverseEffects} /></Card>
        <Card><SectionTitle>Contraindicaciones</SectionTitle><List items={d.contraindications} /></Card>
        <Card className="md:col-span-2"><SectionTitle>Precauciones</SectionTitle><List items={d.precautions} />{d.interactionsNote && <p className="mt-3 text-sm text-slate-600 dark:text-slate-300"><strong>Interacciones (nota):</strong> {d.interactionsNote}</p>}</Card>
        {inter.length > 0 && (
          <Card className="md:col-span-2">
            <SectionTitle hint="Base curada del simulador">Interacciones documentadas</SectionTitle>
            <ul className="space-y-2">
              {inter.map((i) => {
                const other = MONOGRAPH_MAP.get(i.drugs[0] === d.id ? i.drugs[1] : i.drugs[0]);
                return (
                  <li key={i.id} className="flex flex-wrap items-start gap-2 text-sm">
                    <Badge tone={i.relevance === 'alta' ? 'rose' : i.relevance === 'moderada' ? 'amber' : 'slate'}>{i.relevance}</Badge>
                    <span className="min-w-0 flex-1"><strong>{other?.dci}</strong>: {i.summary}</span>
                  </li>
                );
              })}
            </ul>
            <Link to={`/interacciones?a=${d.id}`} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-300"><GitCompareArrows className="h-4 w-4" /> Abrir en el detective de interacciones</Link>
          </Card>
        )}
        <Card className="md:col-span-2">
          <SectionTitle>Fuentes para verificar</SectionTitle>
          <div className="mb-3 flex flex-wrap gap-2 text-sm">
            <a href={dailyMedSearchUrl(d.inn)} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">DailyMed (EE. UU.) <ExternalLink className="h-3 w-3" /></a>
            <a href={pubChemUrl(d.inn)} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">PubChem <ExternalLink className="h-3 w-3" /></a>
            {d.atc?.[0] && <a href={atcUrl(d.atc[0])} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">WHO ATC <ExternalLink className="h-3 w-3" /></a>}
          </div>
          <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">{d.referenceIds.map((r) => { const ref = REFERENCE_MAP.get(r); return ref && <li key={r}>{ref.title} — {ref.publisher} <span className="text-xs text-slate-400">({ref.jurisdiction})</span></li>; })}</ul>
        </Card>
      </div>
    </div>
  );
}
