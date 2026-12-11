import { useMemo, useState } from 'react';
import { LineChart as LineIcon, Copy, RotateCcw, Download } from 'lucide-react';
import { PageHeader, Card, Tabs, Segmented, SliderField, Stat, Notice, Formula, Button, SectionTitle, Badge } from '@/components/ui';
import { SimLineChart, DataTable } from '@/components/charts/LineChartCard';
import { simulateSingleDose, simulateMultipleDose, PK_LIMITATIONS, PkValidationError } from '@/engines/pkEngine';
import type { PharmacokineticParameters } from '@/types';
import { fmt } from '@/lib/format';

type Route = 'iv-bolo' | 'infusion' | 'oral';
interface Scenario { route: Route; dose: number; vd: number; cl: number; f: number; ka: number; tinf: number }

/** Parámetros SINTÉTICOS con fines didácticos (no describen a ningún medicamento comercial). */
const PRESETS: { id: string; label: string; s: Scenario; note: string }[] = [
  { id: 'base', label: 'Fármaco didáctico A', s: { route: 'oral', dose: 500, vd: 40, cl: 5, f: 0.8, ka: 1.2, tinf: 1 }, note: 'Absorción rápida, semivida intermedia.' },
  { id: 'lento', label: 'Absorción lenta (flip-flop)', s: { route: 'oral', dose: 500, vd: 40, cl: 8, f: 0.6, ka: 0.1, tinf: 1 }, note: 'ka < ke: la fase terminal refleja la absorción.' },
  { id: 'vd', label: 'Gran volumen de distribución', s: { route: 'iv-bolo', dose: 500, vd: 300, cl: 20, f: 1, ka: 1, tinf: 1 }, note: 'C₀ baja y semivida larga.' },
  { id: 'cl', label: 'Aclaramiento reducido', s: { route: 'iv-bolo', dose: 500, vd: 40, cl: 1.5, f: 1, ka: 1, tinf: 1 }, note: 'Simula menor capacidad de eliminación.' },
  { id: 'inf', label: 'Infusión de 2 h', s: { route: 'infusion', dose: 500, vd: 40, cl: 5, f: 1, ka: 1, tinf: 2 }, note: 'Orden cero durante la infusión.' },
];

const toParams = (s: Scenario): PharmacokineticParameters => (s.route === 'oral' ? { route: 'oral', dose: s.dose, vd: s.vd, cl: s.cl, f: s.f, ka: s.ka } : { route: 'iv-bolo', dose: s.dose, vd: s.vd, cl: s.cl });

function ScenarioControls({ s, set, title }: { s: Scenario; set: (s: Scenario) => void; title: string }) {
  const up = (k: keyof Scenario) => (v: number) => set({ ...s, [k]: v });
  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>
      <Segmented label={`Vía (${title})`} value={s.route} onChange={(route) => set({ ...s, route })} options={[{ value: 'iv-bolo', label: 'IV bolo' }, { value: 'infusion', label: 'Infusión' }, { value: 'oral', label: 'Oral' }]} size="sm" />
      <SliderField label="Dosis (D)" value={s.dose} min={10} max={2000} step={10} unit="mg" onChange={up('dose')} />
      <SliderField label="Volumen de distribución (Vd)" value={s.vd} min={2} max={500} step={1} unit="L" onChange={up('vd')} />
      <SliderField label="Aclaramiento (CL)" value={s.cl} min={0.2} max={60} step={0.1} unit="L/h" onChange={up('cl')} format={(v) => fmt(v, 3)} />
      {s.route === 'oral' && <>
        <SliderField label="Biodisponibilidad (F)" value={s.f} min={0.05} max={1} step={0.01} onChange={up('f')} format={(v) => `${Math.round(v * 100)} %`} />
        <SliderField label="Constante de absorción (ka)" value={s.ka} min={0.02} max={6} step={0.01} unit="h⁻¹" onChange={up('ka')} format={(v) => fmt(v, 3)} />
      </>}
      {s.route === 'infusion' && <SliderField label="Duración de la infusión" value={s.tinf} min={0.25} max={24} step={0.25} unit="h" onChange={up('tinf')} />}
    </div>
  );
}

function safeSim(s: Scenario, tEnd: number) {
  try {
    return { r: simulateSingleDose(toParams(s), { tEnd, samples: 241, infusionDuration: s.route === 'infusion' ? s.tinf : undefined }), err: null };
  } catch (e) {
    return { r: null, err: e instanceof PkValidationError ? e.issues.join(' ') : String(e) };
  }
}

function downloadCsv(rows: Record<string, number | undefined>[], name: string) {
  const keys = Object.keys(rows[0] ?? {});
  const csv = [keys.join(','), ...rows.map((r) => keys.map((k) => r[k] ?? '').join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function PharmacokineticsPage() {
  const [tab, setTab] = useState<'unica' | 'multiple' | 'teoria'>('unica');
  const [a, setA] = useState<Scenario>(PRESETS[0]!.s);
  const [b, setB] = useState<Scenario | null>(null);
  const [tEnd, setTEnd] = useState(24);
  const [logY, setLogY] = useState(false);
  const [mec, setMec] = useState(2);
  const [mtc, setMtc] = useState(12);
  const [showWindow, setShowWindow] = useState(true);
  const [tau, setTau] = useState(8);
  const [nDoses, setNDoses] = useState(8);

  const simA = useMemo(() => safeSim(a, tEnd), [a, tEnd]);
  const simB = useMemo(() => (b ? safeSim(b, tEnd) : null), [b, tEnd]);
  const data = useMemo(() => simA.r ? simA.r.points.map((p, i) => ({ t: p.t, a: p.c, b: simB?.r?.points[i]?.c })) : [], [simA, simB]);

  const multi = useMemo(() => {
    if (a.route === 'infusion') return null;
    try { return simulateMultipleDose(toParams(a), { tau, doses: nDoses, tEnd: Math.max(tau * nDoses + 3 * tau, 24), samples: 700 }); } catch { return null; }
  }, [a, tau, nDoses]);

  const r = simA.r;
  return (
    <div>
      <PageHeader icon={<LineIcon className="h-5 w-5" />} eyebrow="Laboratorio de farmacocinética" title="Motor farmacocinético" subtitle="Modelo monocompartimental lineal con soluciones analíticas. Los parámetros predefinidos son sintéticos y no describen a ningún medicamento comercial." />
      <Tabs label="Modo de simulación" value={tab} onChange={setTab} tabs={[{ value: 'unica', label: 'Dosis única' }, { value: 'multiple', label: 'Dosis múltiples' }, { value: 'teoria', label: 'Ecuaciones y limitaciones' }]} />
      {tab !== 'teoria' && (
        <div className="mb-4 flex flex-wrap gap-2">
          {PRESETS.map((p) => <Button key={p.id} size="sm" variant="secondary" onClick={() => setA(p.s)} title={p.note}>{p.label}</Button>)}
        </div>
      )}

      {tab === 'unica' && (
        <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
          <Card className="space-y-5">
            <ScenarioControls s={a} set={setA} title="Escenario A" />
            <SliderField label="Horizonte de simulación" value={tEnd} min={4} max={168} step={1} unit="h" onChange={setTEnd} />
            <div className="flex flex-wrap gap-2">
              {!b ? <Button size="sm" variant="secondary" onClick={() => setB({ ...a })}><Copy className="h-4 w-4" /> Comparar con escenario B</Button> : <Button size="sm" variant="ghost" onClick={() => setB(null)}>Quitar escenario B</Button>}
              <Button size="sm" variant="ghost" onClick={() => { setA(PRESETS[0]!.s); setB(null); setTEnd(24); }}><RotateCcw className="h-4 w-4" /> Restablecer</Button>
            </div>
            {b && <div className="border-t border-slate-200 pt-4 dark:border-white/10"><ScenarioControls s={b} set={setB} title="Escenario B" /></div>}
          </Card>
          <div className="min-w-0 space-y-4">
            <Card>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <SectionTitle>Concentración plasmática frente al tiempo</SectionTitle>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <label className="flex items-center gap-1.5"><input type="checkbox" checked={logY} onChange={(e) => setLogY(e.target.checked)} /> Escala log</label>
                  <label className="flex items-center gap-1.5"><input type="checkbox" checked={showWindow} onChange={(e) => setShowWindow(e.target.checked)} /> Ventana conceptual</label>
                  {r && <Button size="sm" variant="ghost" onClick={() => downloadCsv(data, 'pharmaverse-pk.csv')}><Download className="h-4 w-4" /> CSV</Button>}
                </div>
              </div>
              {simA.err ? <Notice tone="danger" title="Parámetros no válidos">{simA.err}</Notice> : (
                <>
                  <SimLineChart ariaLabel={`Curva concentración-tiempo. Cmax ${fmt(r!.cmax)} mg/L a ${fmt(r!.tmax)} h; semivida ${fmt(r!.halfLife)} h.`} data={data} xKey="t" xLabel="Tiempo (h)" yLabel="C (mg/L)" logY={logY}
                    series={[{ key: 'a', label: 'Escenario A', color: '#3b6cf5' }, ...(b ? [{ key: 'b', label: 'Escenario B', color: '#8b5cf6', dashed: true }] : [])]}
                    band={showWindow && !logY ? { y1: mec, y2: mtc, label: 'Ventana conceptual' } : undefined}
                    refLines={showWindow ? [{ y: mec, label: 'CME', color: '#059669' }, { y: mtc, label: 'CMT', color: '#e11d48' }] : []} />
                  <DataTable caption="Concentraciones simuladas" rows={data.filter((_, i) => i % 10 === 0)} columns={[{ key: 't', label: 't (h)' }, { key: 'a', label: 'C A (mg/L)' }, ...(b ? [{ key: 'b', label: 'C B (mg/L)' }] : [])]} />
                </>
              )}
              {showWindow && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <SliderField label="CME conceptual (mínima eficaz)" value={mec} min={0.1} max={30} step={0.1} unit="mg/L" onChange={setMec} />
                  <SliderField label="CMT conceptual (mínima tóxica)" value={mtc} min={0.5} max={60} step={0.5} unit="mg/L" onChange={setMtc} />
                  <p className="text-xs text-slate-500 sm:col-span-2">Los umbrales son conceptuales y ajustables: ilustran el concepto de ventana terapéutica, no valores de ningún fármaco.</p>
                </div>
              )}
            </Card>
            {r && (
              <Card>
                <SectionTitle>Resultados calculados</SectionTitle>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  <Stat label="ke = CL/Vd" value={`${fmt(r.ke)} h⁻¹`} hint={simB?.r ? `B: ${fmt(simB.r.ke)}` : undefined} />
                  <Stat label="t½ = ln2/ke" value={`${fmt(r.halfLife)} h`} hint={simB?.r ? `B: ${fmt(simB.r.halfLife)} h` : undefined} />
                  <Stat label="Cmax" value={`${fmt(r.cmax)} mg/L`} hint={simB?.r ? `B: ${fmt(simB.r.cmax)}` : undefined} />
                  <Stat label="Tmax" value={`${fmt(r.tmax)} h`} hint={simB?.r ? `B: ${fmt(simB.r.tmax)} h` : undefined} />
                  <Stat label="AUC₀–∞ analítica" value={`${fmt(r.aucInf)} mg·h/L`} hint={a.route === 'oral' ? 'F·D/CL' : 'D/CL'} />
                  <Stat label={`AUC₀–${tEnd} (trapecios)`} value={`${fmt(r.aucTrapezoid)} mg·h/L`} hint={`${fmt((r.aucTrapezoid / r.aucInf) * 100, 3)} % del total`} tone={r.aucTrapezoid / r.aucInf < 0.9 ? 'warn' : undefined} />
                  <Stat label="C₀ (bolo IV)" value={a.route === 'iv-bolo' ? `${fmt(a.dose / a.vd)} mg/L` : 'No aplica'} />
                  <Stat label="Tiempo en ventana" value={`${fmt(timeInWindow(data.map((d) => ({ t: d.t, c: d.a })), mec, mtc))} h`} hint="Conceptual" />
                </div>
                {r.warnings.map((w) => <Notice key={w} tone="warn" className="mt-3">{w}</Notice>)}
              </Card>
            )}
          </div>
        </div>
      )}

      {tab === 'multiple' && (
        <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
          <Card className="space-y-5">
            {a.route === 'infusion' && <Notice tone="warn">Las dosis múltiples están implementadas para bolo IV y vía oral. Cambia la vía para continuar.</Notice>}
            <ScenarioControls s={a} set={setA} title="Régimen" />
            <SliderField label="Intervalo posológico (τ)" value={tau} min={1} max={48} step={1} unit="h" onChange={setTau} />
            <SliderField label="Número de dosis" value={nDoses} min={1} max={30} step={1} onChange={setNDoses} />
          </Card>
          <div className="min-w-0 space-y-4">
            <Card>
              <SectionTitle hint="Principio de superposición (cinética lineal)">Acumulación hasta el estado estacionario</SectionTitle>
              {multi ? (
                <SimLineChart ariaLabel="Curva de dosis múltiples" data={multi.points.map((p) => ({ t: p.t, c: p.c }))} xKey="t" xLabel="Tiempo (h)" yLabel="C (mg/L)" series={[{ key: 'c', label: 'Concentración', color: '#06b6d4' }]}
                  refLines={[{ y: multi.cssAvg, label: 'Css promedio', color: '#7c3aed' }]} />
              ) : <Notice tone="danger">No se puede simular este régimen con los parámetros actuales.</Notice>}
            </Card>
            {multi && (
              <Card>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  <Stat label="Factor de acumulación R" value={fmt(multi.accumulationFactor)} hint="1/(1 − e^(−ke·τ))" />
                  <Stat label="Css promedio" value={`${fmt(multi.cssAvg)} mg/L`} hint="F·D/(CL·τ)" />
                  <Stat label="Css,max (bolo IV)" value={multi.cssMax !== undefined ? `${fmt(multi.cssMax)} mg/L` : 'Solo bolo IV'} />
                  <Stat label="Css,min (bolo IV)" value={multi.cssMin !== undefined ? `${fmt(multi.cssMin)} mg/L` : 'Solo bolo IV'} />
                  <Stat label="Tiempo al 90 % de Css" value={`${fmt(multi.timeTo90)} h`} hint="≈ 3,3 semividas" />
                  <Stat label="Semivida" value={`${fmt(multi.halfLife)} h`} />
                  <Stat label="Pico observado" value={`${fmt(multi.peakObserved)} mg/L`} />
                  <Stat label="τ / t½" value={fmt(tau / multi.halfLife)} hint={tau / multi.halfLife < 1 ? 'Acumulación marcada' : 'Acumulación moderada o baja'} />
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {tab === 'teoria' && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card><SectionTitle>Bolo intravenoso</SectionTitle><Formula>C(t) = (D / Vd) · e^(−ke·t)</Formula><Formula className="mt-2">ke = CL / Vd · t½ = ln 2 / ke</Formula><Formula className="mt-2">AUC₀–∞ = D / CL</Formula></Card>
          <Card><SectionTitle>Vía oral (absorción de primer orden)</SectionTitle><Formula>C(t) = F·D·ka / [Vd·(ka − ke)] · (e^(−ke·t) − e^(−ka·t))</Formula><Formula className="mt-2">Tmax = ln(ka/ke) / (ka − ke)</Formula><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Si ka = ke la expresión es indeterminada; el motor usa el límite <code>C(t) = F·D·k·t·e^(−k·t)/Vd</code> con Tmax = 1/k.</p></Card>
          <Card><SectionTitle>Infusión de orden cero</SectionTitle><Formula>C(t ≤ T) = R₀/CL · (1 − e^(−ke·t)),  R₀ = D/T</Formula><Formula className="mt-2">C(t &gt; T) = C(T) · e^(−ke·(t − T))</Formula></Card>
          <Card><SectionTitle>Dosis múltiples</SectionTitle><Formula>C(t) = Σᵢ C₁(t − i·τ)   (superposición)</Formula><Formula className="mt-2">R = 1 / (1 − e^(−ke·τ)) · Css,prom = F·D / (CL·τ)</Formula></Card>
          <Card className="md:col-span-2">
            <SectionTitle>Limitaciones del modelo</SectionTitle>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-200">{PK_LIMITATIONS.map((l) => <li key={l}>{l}</li>)}</ul>
            <p className="mt-3 text-sm text-slate-500"><Badge tone="sim">Verificado por pruebas</Badge> El motor se valida con pruebas automatizadas: C(t½) = C₀/2, AUC por trapecios ≈ D/CL, continuidad del caso ka = ke, Tmax analítico = máximo numérico y factor de acumulación analítico.</p>
          </Card>
        </div>
      )}
    </div>
  );
}

function timeInWindow(pts: { t: number; c: number }[], lo: number, hi: number) {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i]!, q = pts[i - 1]!;
    const mid = (p.c + q.c) / 2;
    if (mid >= lo && mid <= hi) total += p.t - q.t;
  }
  return total;
}
