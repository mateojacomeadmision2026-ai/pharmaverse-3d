import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Atom, RotateCw, Eye, GitCompareArrows, BookOpenText } from 'lucide-react';
import { PageHeader, Card, Tabs, Segmented, SelectField, SectionTitle, Stat, Badge, Notice } from '@/components/ui';
import { loadMolecules, MOLECULE_NAMES, MOLECULE_TO_DRUG, FG_LABELS, ELEMENT_NAMES, type MoleculeFile } from '@/data/molecules';
import { hasWebGL, MoleculeFallback2D, type RenderMode } from '@/components/molecule/moleculeShared';
import { ReceptorConcept } from '@/components/molecule/ReceptorConcept';
import { lipinski } from '@/engines/chemistryEngine';
import { useSettings } from '@/stores/settingsStore';
import { useReducedMotion } from '@/hooks/usePreferences';
import type { MolecularStructure } from '@/types';
import { fmt } from '@/lib/format';
import { cn } from '@/lib/cn';

const Viewer = lazy(() => import('@/components/molecule/MoleculeViewer'));

function ViewerBox({ mol, mode, showH, highlight, selected, onSelect, autoRotate, className }: { mol: MolecularStructure; mode: RenderMode; showH: boolean; highlight: number[] | null; selected: number | null; onSelect: (i: number | null) => void; autoRotate: boolean; className?: string }) {
  const quality = useSettings((s) => s.quality3d);
  const [gl] = useState(() => hasWebGL());
  return (
    <div className={cn('relative overflow-hidden rounded-2xl bg-ink-900', className)}>
      {gl ? (
        <Suspense fallback={<div className="grid h-full place-items-center text-sm text-slate-400">Cargando visor 3D…</div>}>
          <Viewer mol={mol} mode={mode} showH={showH} highlight={highlight} selected={selected} onSelect={onSelect} autoRotate={autoRotate} quality={quality} />
        </Suspense>
      ) : (
        <div className="h-full bg-white p-2 dark:bg-ink-900"><p className="mb-1 text-xs text-amber-600">WebGL no disponible: se muestra una proyección 2D interactiva.</p><MoleculeFallback2D mol={mol} showH={showH} highlight={highlight} selected={selected} onSelect={onSelect} /></div>
      )}
      <p className="pointer-events-none absolute bottom-2 left-3 text-[11px] text-slate-400">Arrastra para rotar · rueda/pellizco para ampliar · toca un átomo</p>
    </div>
  );
}

function Properties({ m }: { m: MolecularStructure }) {
  const lip = lipinski({ mw: m.molecularWeight, logP: m.computed.cLogP, hbd: m.computed.hbondDonors, hba: m.computed.hbondAcceptors });
  return (
    <div className="grid grid-cols-2 gap-2">
      <Stat label="Fórmula" value={m.formula} />
      <Stat label="Masa molar" value={`${fmt(m.molecularWeight, 5)} g/mol`} />
      <Stat label="Masa monoisotópica" value={`${fmt(m.monoisotopicMass, 7)} Da`} />
      <Stat label="cLogP (estimado)" value={fmt(m.computed.cLogP, 3)} />
      <Stat label="TPSA" value={`${fmt(m.computed.tpsa, 3)} Å²`} />
      <Stat label="Donadores / aceptores de H" value={`${m.computed.hbondDonors} / ${m.computed.hbondAcceptors}`} />
      <Stat label="Enlaces rotables" value={m.computed.rotatableBonds} />
      <Stat label="Estereocentros" value={m.computed.stereoCenters} hint={m.cip.length ? m.cip.map((c) => `átomo ${c.atom}: ${c.label}`).join(', ') : undefined} />
      <div className="col-span-2"><Badge tone={lip.passes ? 'emerald' : 'amber'}>Regla de Lipinski: {lip.passes ? 'cumple' : 'no cumple'} ({lip.violations.length} incumplimiento{lip.violations.length === 1 ? '' : 's'})</Badge></div>
    </div>
  );
}

export default function MolecularLabPage() {
  const [params, setParams] = useSearchParams();
  const [file, setFile] = useState<MoleculeFile | null>(null);
  const [tab, setTab] = useState<'explorar' | 'comparar' | 'receptor'>('explorar');
  const [mode, setMode] = useState<RenderMode>('bolas');
  const [showH, setShowH] = useState(true);
  const [fg, setFg] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [rotate, setRotate] = useState(false);
  const [cmpB, setCmpB] = useState('ibuprofen');
  const reduced = useReducedMotion();
  const id = params.get('m') ?? 'aspirin';

  useEffect(() => { loadMolecules().then(setFile); }, []);
  const mol = useMemo(() => file?.molecules.find((m) => m.id === id) ?? file?.molecules[0], [file, id]);
  const molB = useMemo(() => file?.molecules.find((m) => m.id === cmpB), [file, cmpB]);
  useEffect(() => { setFg(null); setSelected(null); }, [id]);

  if (!file || !mol) return <p role="status" className="text-sm text-slate-500">Cargando estructuras…</p>;
  const options = file.molecules.map((m) => ({ value: m.id, label: MOLECULE_NAMES[m.id] ?? m.id })).sort((a, b) => a.label.localeCompare(b.label, 'es'));
  const highlight = fg !== null ? mol.functionalGroups[fg]?.atoms ?? null : null;
  const atom = selected !== null ? mol.atoms[selected] : null;
  const neighbors = selected !== null ? mol.bonds.filter((b) => b.a === selected || b.b === selected).map((b) => ({ idx: b.a === selected ? b.b : b.a, order: b.arom ? 'aromático' : b.order === 2 ? 'doble' : b.order === 3 ? 'triple' : 'simple' })) : [];
  const drugId = MOLECULE_TO_DRUG[mol.id];

  return (
    <div>
      <PageHeader icon={<Atom className="h-5 w-5" />} eyebrow="Experiencia B · Laboratorio" title="Laboratorio molecular 3D" subtitle={`${file.molecules.length} estructuras con geometría 3D precalculada (OpenChemLib, campo de fuerza MMFF94s+). Fórmulas y estereoquímica verificadas durante la generación.`} />
      <Tabs label="Modo del laboratorio" value={tab} onChange={setTab} tabs={[{ value: 'explorar', label: 'Explorar', icon: <Eye className="h-4 w-4" /> }, { value: 'comparar', label: 'Comparar dos moléculas', icon: <GitCompareArrows className="h-4 w-4" /> }, { value: 'receptor', label: 'Unión a receptor (conceptual)' }]} />
      {tab !== 'receptor' && (
        <Card className="mb-4">
          <div className="flex flex-wrap items-end gap-3">
            <SelectField className="min-w-56" label={tab === 'comparar' ? 'Molécula A' : 'Molécula'} value={mol.id} onChange={(v) => setParams({ m: v }, { replace: true })} options={options} />
            {tab === 'comparar' && <SelectField className="min-w-56" label="Molécula B" value={cmpB} onChange={setCmpB} options={options} />}
            <div><span className="label mb-1 block">Representación</span><Segmented label="Representación" value={mode} onChange={setMode} options={[{ value: 'bolas', label: 'Bolas y varillas' }, { value: 'espacial', label: 'Espacial (vdW)' }, { value: 'varillas', label: 'Varillas' }]} size="sm" /></div>
            <label className="flex h-10 items-center gap-2 text-sm"><input type="checkbox" checked={showH} onChange={(e) => setShowH(e.target.checked)} /> Hidrógenos</label>
            <label className={cn('flex h-10 items-center gap-2 text-sm', reduced && 'opacity-50')}><input type="checkbox" checked={rotate && !reduced} disabled={reduced} onChange={(e) => setRotate(e.target.checked)} /> <RotateCw className="h-4 w-4" /> Rotación automática</label>
          </div>
          {reduced && <p className="mt-2 text-xs text-slate-500">La rotación automática está desactivada porque se solicitó reducir el movimiento.</p>}
        </Card>
      )}

      {tab === 'explorar' && (
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0 space-y-4">
            <ViewerBox mol={mol} mode={mode} showH={showH} highlight={highlight} selected={selected} onSelect={setSelected} autoRotate={rotate && !reduced} className="h-[52vh] min-h-80" />
            <Card>
              <SectionTitle hint="Detección automática por reglas">Grupos funcionales</SectionTitle>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setFg(null)} aria-pressed={fg === null} className={cn('rounded-full px-3 py-1 text-sm ring-1', fg === null ? 'bg-slate-900 text-white ring-slate-900 dark:bg-white dark:text-slate-900' : 'ring-slate-200 dark:ring-white/10')}>Ninguno</button>
                {mol.functionalGroups.map((g, i) => (
                  <button key={i} type="button" onClick={() => setFg(fg === i ? null : i)} aria-pressed={fg === i} className={cn('rounded-full px-3 py-1 text-sm ring-1', fg === i ? 'bg-amber-400 text-slate-900 ring-amber-400' : 'ring-slate-200 hover:bg-slate-50 dark:ring-white/10 dark:hover:bg-white/5')}>{FG_LABELS[g.key] ?? g.key}</button>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500">Las reglas de detección son simplificadas; algunas asignaciones pueden requerir revisión química.</p>
            </Card>
          </div>
          <div className="space-y-4">
            <Card>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">{MOLECULE_NAMES[mol.id]}</p>
              <p className="mb-3 break-all font-mono text-xs text-slate-500">SMILES: {mol.smiles}</p>
              <Properties m={mol} />
              {drugId && <Link to={`/atlas/${drugId}`} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-300"><BookOpenText className="h-4 w-4" /> Ver monografía</Link>}
            </Card>
            <Card>
              <SectionTitle>Átomo seleccionado</SectionTitle>
              {atom ? (
                <div className="text-sm">
                  <p><strong>{ELEMENT_NAMES[atom.el] ?? atom.el}</strong> ({atom.el}) · índice {selected}</p>
                  <p className="text-slate-600 dark:text-slate-300">Coordenadas (Å): {fmt(atom.x, 3)}, {fmt(atom.y, 3)}, {fmt(atom.z, 3)}</p>
                  {atom.arom && <p>Forma parte de un sistema aromático.</p>}
                  {atom.charge ? <p>Carga formal: {atom.charge > 0 ? `+${atom.charge}` : atom.charge}</p> : null}
                  {mol.cip.find((c) => c.atom === selected) && <p>Estereocentro: configuración <strong>{mol.cip.find((c) => c.atom === selected)!.label}</strong> (CIP)</p>}
                  <p className="mt-1">Enlaces: {neighbors.map((n) => `${mol.atoms[n.idx]!.el}${n.idx} (${n.order})`).join(', ') || '—'}</p>
                  <p className="mt-1">Grupos: {mol.functionalGroups.filter((g) => g.atoms.includes(selected!)).map((g) => FG_LABELS[g.key]).join(', ') || 'ninguno detectado'}</p>
                </div>
              ) : <p className="text-sm text-slate-500">Toca o haz clic en un átomo del modelo.</p>}
            </Card>
          </div>
        </div>
      )}

      {tab === 'comparar' && molB && (
        <div className="grid gap-4 md:grid-cols-2">
          {[mol, molB].map((m, k) => (
            <div key={k} className="min-w-0 space-y-3">
              <ViewerBox mol={m} mode={mode} showH={showH} highlight={null} selected={null} onSelect={() => {}} autoRotate={rotate && !reduced} className="h-80" />
              <Card><p className="mb-2 font-semibold">{MOLECULE_NAMES[m.id]}</p><Properties m={m} /><p className="mt-2 text-xs text-slate-500">Grupos: {[...new Set(m.functionalGroups.map((g) => FG_LABELS[g.key]))].join(', ')}</p></Card>
            </div>
          ))}
          <Notice className="md:col-span-2">Compara cómo los grupos ionizables y la polaridad (TPSA, donadores/aceptores) se relacionan con la lipofilia estimada (cLogP). Son descriptores calculados, no mediciones experimentales.</Notice>
        </div>
      )}

      {tab === 'receptor' && <Card><ReceptorConcept /></Card>}
    </div>
  );
}
