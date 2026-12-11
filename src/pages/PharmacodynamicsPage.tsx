import { useMemo, useState } from 'react';
import { Activity } from 'lucide-react';
import { PageHeader, Card, Tabs, SliderField, Stat, Notice, Formula, SectionTitle, Button } from '@/components/ui';
import { SimLineChart } from '@/components/charts/LineChartCard';
import { doseResponseTable, competitiveShift, noncompetitiveScale, partialAgonist, schild, concentrationForFraction, emaxEffect, PD_LIMITATIONS } from '@/engines/pdEngine';
import { createRng } from '@/lib/rng';
import { fmt } from '@/lib/format';
import type { PharmacodynamicParameters } from '@/types';

type Tab = 'curva' | 'antagonismo' | 'parcial' | 'ejercicios' | 'teoria';

function Exercises() {
  const [seed, setSeed] = useState(1);
  const ex = useMemo(() => {
    const rng = createRng(seed * 7919);
    const p: PharmacodynamicParameters = { e0: 0, emax: 100, ec50: rng.pick([2, 5, 10, 20, 50]), hill: rng.pick([1, 1, 2]) };
    const kind = rng.pick(['ec80', 'efecto', 'shift'] as const);
    if (kind === 'ec80') return { q: `Un agonista ficticio tiene EC50 = ${p.ec50} nM, Emax = 100 % y n = ${p.hill}. ¿Qué concentración produce el 80 % del efecto máximo (nM)?`, a: concentrationForFraction(0.8, p), unit: 'nM', how: `EC80 = EC50·(0,8/0,2)^(1/n) = ${p.ec50}·4^(1/${p.hill})` };
    if (kind === 'efecto') { const c = rng.pick([1, 4, 10, 25, 80]); return { q: `Con EC50 = ${p.ec50} nM, Emax = 100 % y n = ${p.hill}, ¿qué efecto (%) produce una concentración de ${c} nM?`, a: emaxEffect(c, p), unit: '%', how: `E = Emax·Cⁿ/(EC50ⁿ + Cⁿ) = 100·${c}^${p.hill}/(${p.ec50}^${p.hill} + ${c}^${p.hill})` }; }
    const b = rng.pick([1, 3, 9]); const kb = rng.pick([1, 3]);
    return { q: `Un antagonista competitivo (KB = ${kb} nM) está presente a ${b} nM. Si la EC50 del agonista sin antagonista es ${p.ec50} nM, ¿cuál es la EC50 aparente (nM)?`, a: competitiveShift(p, b, kb).ec50, unit: 'nM', how: `EC50' = EC50·(1 + [B]/KB) = ${p.ec50}·(1 + ${b}/${kb})` };
  }, [seed]);
  const [val, setVal] = useState('');
  const [checked, setChecked] = useState(false);
  const ok = Math.abs(Number(val.replace(',', '.')) - ex.a) / ex.a <= 0.02;
  return (
    <Card>
      <SectionTitle hint="Generados con semilla">Ejercicio #{seed}</SectionTitle>
      <p className="text-slate-800 dark:text-slate-100">{ex.q}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input aria-label="Tu respuesta" className="input w-40" inputMode="decimal" value={val} onChange={(e) => { setVal(e.target.value); setChecked(false); }} />
        <span className="text-sm">{ex.unit}</span>
        <Button onClick={() => setChecked(true)} disabled={!val}>Comprobar</Button>
        <Button variant="secondary" onClick={() => { setSeed((s) => s + 1); setVal(''); setChecked(false); }}>Otro ejercicio</Button>
      </div>
      {checked && <Notice tone={ok ? 'success' : 'warn'} className="mt-3" title={ok ? 'Correcto (tolerancia 2 %)' : 'Revisa el cálculo'}>{ex.how} = {fmt(ex.a, 4)} {ex.unit}</Notice>}
    </Card>
  );
}

export default function PharmacodynamicsPage() {
  const [tab, setTab] = useState<Tab>('curva');
  const [p, setP] = useState<PharmacodynamicParameters>({ e0: 0, emax: 100, ec50: 10, hill: 1 });
  const [logX, setLogX] = useState(true);
  const [antag, setAntag] = useState(3);
  const [kb, setKb] = useState(1);
  const [alpha, setAlpha] = useState(0.4);
  const up = (k: keyof PharmacodynamicParameters) => (v: number) => setP((s) => ({ ...s, [k]: v }));

  const curve = useMemo(() => doseResponseTable([{ key: 'e', params: p }, { key: 'h1', params: { ...p, hill: 1 } }], 0.01, 10000, 161), [p]);
  const ant = useMemo(() => doseResponseTable([
    { key: 'ag', params: p },
    { key: 'comp', params: competitiveShift(p, antag, kb) },
    { key: 'comp2', params: competitiveShift(p, antag * 10, kb) },
    { key: 'nc', params: noncompetitiveScale(p, antag, kb) },
  ], 0.01, 100000, 181), [p, antag, kb]);
  const part = useMemo(() => doseResponseTable([{ key: 'full', params: p }, { key: 'partial', params: partialAgonist(p, alpha) }], 0.01, 10000, 161), [p, alpha]);
  const sch = schild(antag, kb);

  const controls = (
    <Card className="space-y-4">
      <SliderField label="E₀ (efecto basal)" value={p.e0} min={0} max={30} step={1} unit="%" onChange={up('e0')} />
      <SliderField label="Emax" value={p.emax} min={10} max={100} step={1} unit="%" onChange={up('emax')} />
      <SliderField label="EC50" value={p.ec50} min={0.1} max={1000} step={0.1} unit="nM" onChange={up('ec50')} format={(v) => fmt(v, 3)} />
      <SliderField label="Coeficiente de Hill (n)" value={p.hill} min={0.3} max={4} step={0.1} onChange={up('hill')} format={(v) => fmt(v, 2)} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={logX} onChange={(e) => setLogX(e.target.checked)} /> Eje de concentración logarítmico</label>
    </Card>
  );

  return (
    <div>
      <PageHeader icon={<Activity className="h-5 w-5" />} eyebrow="Laboratorio de farmacodinamia" title="Farmacodinamia" subtitle="Modelo Emax sigmoide (Hill), antagonismo competitivo y no competitivo, agonistas parciales. Parámetros ficticios." />
      <Tabs label="Secciones de farmacodinamia" value={tab} onChange={setTab} tabs={[{ value: 'curva', label: 'Curva Emax / Hill' }, { value: 'antagonismo', label: 'Antagonismo' }, { value: 'parcial', label: 'Agonista parcial' }, { value: 'ejercicios', label: 'Ejercicios' }, { value: 'teoria', label: 'Ecuaciones' }]} />
      {tab === 'curva' && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          {controls}
          <div className="min-w-0 space-y-4">
            <Card><SimLineChart ariaLabel="Curva concentración-efecto" data={curve} xKey="c" logX={logX} xLabel="Concentración (nM)" yLabel="Efecto (%)" series={[{ key: 'e', label: `n = ${fmt(p.hill, 2)}`, color: '#8b5cf6' }, ...(p.hill !== 1 ? [{ key: 'h1', label: 'n = 1 (referencia)', color: '#94a3b8', dashed: true }] : [])]} refLines={[{ x: p.ec50, label: 'EC50', color: '#7c3aed' }, { y: p.e0 + p.emax / 2, label: '50 % Emax' }]} yDomain={[0, 'auto']} /></Card>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="EC20" value={`${fmt(concentrationForFraction(0.2, p))} nM`} />
              <Stat label="EC50" value={`${fmt(p.ec50)} nM`} />
              <Stat label="EC80" value={`${fmt(concentrationForFraction(0.8, p))} nM`} />
              <Stat label="Rango EC10–EC90" value={`×${fmt(concentrationForFraction(0.9, p) / concentrationForFraction(0.1, p))}`} hint="81^(1/n)" />
            </div>
          </div>
        </div>
      )}
      {tab === 'antagonismo' && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-4">
            <SliderField label="[Antagonista]" value={antag} min={0} max={100} step={0.5} unit="nM" onChange={setAntag} />
            <SliderField label="KB del antagonista" value={kb} min={0.1} max={50} step={0.1} unit="nM" onChange={setKb} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={logX} onChange={(e) => setLogX(e.target.checked)} /> Eje logarítmico</label>
          </Card>
          <div className="min-w-0 space-y-4">
            <Card><SimLineChart ariaLabel="Curvas con antagonistas" data={ant} xKey="c" logX={logX} xLabel="Concentración de agonista (nM)" yLabel="Efecto (%)" series={[{ key: 'ag', label: 'Agonista solo', color: '#0f172a' }, { key: 'comp', label: 'Competitivo [B]', color: '#3b6cf5' }, { key: 'comp2', label: 'Competitivo 10×[B]', color: '#06b6d4', dashed: true }, { key: 'nc', label: 'No competitivo [B]', color: '#e11d48' }]} yDomain={[0, 'auto']} /></Card>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Razón de dosis (DR)" value={fmt(sch.doseRatio)} hint="1 + [B]/KB" />
              <Stat label="pA₂ = −log KB (M)" value={fmt(-Math.log10(kb * 1e-9), 3)} />
              <Stat label="EC50 aparente (comp.)" value={`${fmt(p.ec50 * sch.doseRatio)} nM`} />
              <Stat label="Emax aparente (no comp.)" value={`${fmt(noncompetitiveScale(p, antag, kb).emax)} %`} />
            </div>
            <Notice>El antagonismo competitivo desplaza la curva a la derecha <strong>sin reducir el Emax</strong> (superable). El no competitivo reduce el Emax (insuperable) en este modelo simplificado.</Notice>
          </div>
        </div>
      )}
      {tab === 'parcial' && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-4"><SliderField label="Actividad intrínseca (α)" value={alpha} min={0} max={1} step={0.01} onChange={setAlpha} format={(v) => fmt(v, 2)} /></Card>
          <Card className="min-w-0"><SimLineChart ariaLabel="Agonista completo frente a parcial" data={part} xKey="c" logX xLabel="Concentración (nM)" yLabel="Efecto (%)" series={[{ key: 'full', label: 'Agonista completo (α = 1)', color: '#10b981' }, { key: 'partial', label: `Agonista parcial (α = ${fmt(alpha, 2)})`, color: '#f59e0b' }]} yDomain={[0, 'auto']} /></Card>
        </div>
      )}
      {tab === 'ejercicios' && <Exercises />}
      {tab === 'teoria' && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card><SectionTitle>Modelo Emax sigmoide (Hill)</SectionTitle><Formula>E = E₀ + Emax·Cⁿ / (EC50ⁿ + Cⁿ)</Formula><Formula className="mt-2">EC_f = EC50 · (f / (1 − f))^(1/n)</Formula></Card>
          <Card><SectionTitle>Antagonismo competitivo (Schild)</SectionTitle><Formula>EC50' = EC50 · (1 + [B]/KB)</Formula><Formula className="mt-2">log(DR − 1) = log[B] − log KB</Formula></Card>
          <Card><SectionTitle>No competitivo (simplificado)</SectionTitle><Formula>Emax' = Emax · KB / (KB + [B])</Formula></Card>
          <Card><SectionTitle>Limitaciones</SectionTitle><ul className="list-disc space-y-1 pl-5 text-sm">{PD_LIMITATIONS.map((l) => <li key={l}>{l}</li>)}</ul></Card>
        </div>
      )}
    </div>
  );
}
