import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpenText, Star, GitCompareArrows, X, Search } from 'lucide-react';
import { PageHeader, Card, Badge, Button, Notice, SelectField, Modal, EmptyState, Verification } from '@/components/ui';
import { MONOGRAPHS, MONOGRAPH_MAP } from '@/data/drugs/monographs';
import { CATEGORY_LABELS, FAMILY_MAP } from '@/data/drugs/families';
import { useProgress } from '@/stores/progressStore';
import { normalize } from '@/lib/text';
import { cn } from '@/lib/cn';
import type { DrugMonograph } from '@/types';

const ROUTES = [...new Set(MONOGRAPHS.flatMap((m) => m.routes.map((r) => r.split(' ')[0]!)))].sort();

function CompareTable({ drugs }: { drugs: DrugMonograph[] }) {
  const rows: [string, (d: DrugMonograph) => string][] = [
    ['Categoría', (d) => CATEGORY_LABELS[d.category]],
    ['Familia', (d) => FAMILY_MAP.get(d.familyId)?.name ?? d.familyId],
    ['Código ATC', (d) => d.atc?.join(', ') ?? 'No registrado'],
    ['Mecanismo', (d) => d.mechanism],
    ['Dianas', (d) => d.targets.join('; ')],
    ['Vías', (d) => d.routes.join(', ')],
    ['Semivida (aprox.)', (d) => d.pkSummary.halfLife ?? 'No documentada en esta versión'],
    ['Metabolismo', (d) => d.pkSummary.metabolism ?? 'No documentado en esta versión'],
    ['Eliminación', (d) => d.pkSummary.elimination ?? 'No documentada en esta versión'],
    ['Efectos adversos', (d) => d.adverseEffects.join('; ')],
    ['Contraindicaciones', (d) => d.contraindications.join('; ')],
  ];
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-separate border-spacing-0 text-sm">
        <thead>
          <tr><th className="sticky left-0 bg-white p-2 text-left dark:bg-ink-900" />{drugs.map((d) => <th key={d.id} className="p-2 text-left font-semibold text-slate-900 dark:text-white">{d.dci}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(([label, get]) => (
            <tr key={label} className="align-top">
              <th scope="row" className="sticky left-0 border-t border-slate-200 bg-white p-2 text-left text-xs font-medium text-slate-500 dark:border-white/10 dark:bg-ink-900">{label}</th>
              {drugs.map((d) => <td key={d.id} className="border-t border-slate-200 p-2 text-slate-700 dark:border-white/10 dark:text-slate-200">{get(d)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AtlasPage() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [cat, setCat] = useState<string>(params.get('categoria') ?? '');
  const [route, setRoute] = useState('');
  const [onlyFav, setOnlyFav] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const favorites = useProgress((s) => s.favorites);
  const toggleFavorite = useProgress((s) => s.toggleFavorite);

  const list = useMemo(() => {
    const nq = normalize(q);
    return MONOGRAPHS.filter((m) => {
      if (cat && m.category !== cat) return false;
      if (route && !m.routes.some((r) => r.startsWith(route))) return false;
      if (onlyFav && !favorites.includes(m.id)) return false;
      if (!nq) return true;
      const hay = normalize([m.dci, m.inn, m.mechanism, FAMILY_MAP.get(m.familyId)?.name, ...m.targets, ...(m.keywords ?? []), ...(m.atc ?? [])].join(' '));
      return nq.split(' ').every((t) => hay.includes(t));
    });
  }, [q, cat, route, onlyFav, favorites]);

  const toggleCompare = (id: string) => setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id]));

  return (
    <div>
      <PageHeader icon={<BookOpenText className="h-5 w-5" />} eyebrow="Atlas farmacológico" title="Atlas de medicamentos" subtitle={`${MONOGRAPHS.length} monografías educativas. Sin pautas de dosificación: consulta siempre la ficha técnica oficial vigente de tu país.`} />
      <Notice tone="warn" className="mb-5" title="Estado editorial">Las monografías se redactaron a nivel de libro de texto y están marcadas como «verificación de fuente pendiente» hasta su revisión por un profesional frente a la ficha técnica oficial. La información de DailyMed corresponde a EE. UU. y no equivale a la autorización en Ecuador (ARCSA).</Notice>
      <Card className="mb-5">
        <div className="grid gap-3 md:grid-cols-[1fr_200px_180px_auto] md:items-end">
          <div>
            <label htmlFor="atlas-q" className="label mb-1 block">Buscar</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="atlas-q" value={q} onChange={(e) => { setQ(e.target.value); setParams(e.target.value ? { q: e.target.value } : {}, { replace: true }); }} className="input pl-9" placeholder="Nombre, mecanismo, diana, ATC…" />
            </div>
          </div>
          <SelectField label="Categoría" value={cat} onChange={setCat} options={[{ value: '', label: 'Todas' }, ...Object.entries(CATEGORY_LABELS).map(([v, l]) => ({ value: v, label: l }))]} />
          <SelectField label="Vía" value={route} onChange={setRoute} options={[{ value: '', label: 'Todas' }, ...ROUTES.map((r) => ({ value: r, label: r }))]} />
          <label className="flex h-10 items-center gap-2 text-sm"><input type="checkbox" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} /> Solo favoritos</label>
        </div>
      </Card>
      {compare.length > 0 && (
        <div className="sticky top-16 z-10 mb-4 flex flex-wrap items-center gap-2 rounded-2xl bg-slate-900 p-3 text-white shadow-lift dark:bg-white dark:text-slate-900">
          <GitCompareArrows className="h-4 w-4" />
          <span className="text-sm">Comparar ({compare.length}/3):</span>
          {compare.map((id) => <button key={id} type="button" onClick={() => toggleCompare(id)} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs dark:bg-slate-900/10">{MONOGRAPH_MAP.get(id)?.dci}<X className="h-3 w-3" aria-label="Quitar" /></button>)}
          <div className="ml-auto flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setCompare([])}>Limpiar</Button>
            <Button size="sm" onClick={() => setShowCompare(true)} disabled={compare.length < 2}>Comparar</Button>
          </div>
        </div>
      )}
      <p className="mb-3 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">{list.length} resultado{list.length === 1 ? '' : 's'}</p>
      {list.length === 0 ? <EmptyState title="Sin resultados">Prueba con otro término o elimina filtros.</EmptyState> : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((m) => {
            const fav = favorites.includes(m.id);
            const inCmp = compare.includes(m.id);
            return (
              <li key={m.id} className="card flex min-w-0 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link to={`/atlas/${m.id}`} className="min-w-0">
                    <p className="truncate font-semibold text-slate-900 hover:text-brand-600 dark:text-white">{m.dci}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{m.inn} · {m.atc?.[0] ?? 'ATC no registrado'}</p>
                  </Link>
                  <button type="button" onClick={() => toggleFavorite(m.id)} aria-pressed={fav} aria-label={fav ? `Quitar ${m.dci} de favoritos` : `Añadir ${m.dci} a favoritos`} className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-white/10">
                    <Star className={cn('h-4 w-4', fav ? 'fill-amber-400 text-amber-400' : 'text-slate-400')} />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5"><Badge tone="pharma">{CATEGORY_LABELS[m.category]}</Badge><Badge>{FAMILY_MAP.get(m.familyId)?.name}</Badge></div>
                <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-600 dark:text-slate-300">{m.mechanism}</p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <Verification status={m.verification} />
                  <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={inCmp} disabled={!inCmp && compare.length >= 3} onChange={() => toggleCompare(m.id)} /> Comparar</label>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Modal open={showCompare} onClose={() => setShowCompare(false)} title="Comparación de principios activos" wide>
        <CompareTable drugs={compare.map((id) => MONOGRAPH_MAP.get(id)!).filter(Boolean)} />
      </Modal>
    </div>
  );
}
