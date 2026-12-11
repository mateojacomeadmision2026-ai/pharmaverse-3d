import { useMemo, useState } from 'react';
import { FlaskConical, Plus, Trash2, Save } from 'lucide-react';
import { PageHeader, Card, Tabs, SliderField, Stat, Notice, Formula, SectionTitle, Button, SelectField, Badge, Progress, Field } from '@/components/ui';
import { SimLineChart } from '@/components/charts/LineChartCard';
import { EXCIPIENTS, EXCIPIENT_MAP, DOSAGE_FORMS, assessFormulation, noyesWhitney, stokesVelocity, hlbMix, hlbBlend, arrheniusExtrapolate, t90FirstOrder, type DosageFormId } from '@/engines/formulationEngine';
import { useLab } from '@/stores/labStore';
import { fmt, dateEs } from '@/lib/format';

type Tab = 'studio' | 'disolucion' | 'stokes' | 'hlb' | 'estabilidad';

function Studio() {
  const [form, setForm] = useState<DosageFormId>('comprimido');
  const [comps, setComps] = useState<{ id: string; pct: number }[]>([{ id: 'api', pct: 30 }, { id: 'mcc', pct: 60 }, { id: 'croscarmelosa', pct: 4 }]);
  const [addId, setAddId] = useState('estearato-mg');
  const [name, setName] = useState('Mi formulación');
  const lab = useLab();
  const a = useMemo(() => assessFormulation(form, comps), [form, comps]);
  const total = comps.reduce((s, c) => s + c.pct, 0);
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <Card>
        <SelectField label="Forma farmacéutica" value={form} onChange={(v) => setForm(v as DosageFormId)} options={Object.entries(DOSAGE_FORMS).map(([v, d]) => ({ value: v, label: d.label }))} hint={DOSAGE_FORMS[form].description} />
        <SectionTitle hint={`Total: ${fmt(total, 4)} %`}>Componentes</SectionTitle>
        <ul className="space-y-3">
          {comps.map((c, i) => {
            const e = EXCIPIENT_MAP.get(c.id)!;
            return (
              <li key={i} className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                <div className="flex items-start justify-between gap-2"><div><p className="font-medium">{e.name} <Badge>{e.role}</Badge></p><p className="text-xs text-slate-500">{e.note}</p></div><button type="button" aria-label={`Quitar ${e.name}`} onClick={() => setComps((s) => s.filter((_, j) => j !== i))} className="rounded p-1 hover:bg-slate-200 dark:hover:bg-white/10"><Trash2 className="h-4 w-4" /></button></div>
                <SliderField label="Proporción" value={c.pct} min={0} max={100} step={0.5} unit="%" onChange={(v) => setComps((s) => s.map((x, j) => (j === i ? { ...x, pct: v } : x)))} />
              </li>
            );
          })}
        </ul>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <SelectField className="min-w-60 flex-1" label="Añadir excipiente" value={addId} onChange={setAddId} options={EXCIPIENTS.map((e) => ({ value: e.id, label: `${e.name} (${e.role})` }))} />
          <Button variant="secondary" onClick={() => setComps((s) => [...s, { id: addId, pct: 1 }])}><Plus className="h-4 w-4" /> Añadir</Button>
          <Button variant="ghost" onClick={() => { const rest = total - (comps[0]?.pct ?? 0); setComps((s) => s.map((c, i) => (i === 0 ? { ...c, pct: Math.max(0, +(100 - rest).toFixed(1)) } : c))); }}>Ajustar el 1.º al 100 %</Button>
        </div>
      </Card>
      <div className="space-y-4">
        <Card>
          <SectionTitle>Evaluación conceptual</SectionTitle>
          {a.missingRequired.length > 0 && <Notice tone="danger" className="mb-2" title="Faltan funciones obligatorias">{a.missingRequired.join(', ')}</Notice>}
          {a.missingRecommended.length > 0 && <Notice tone="info" className="mb-2" title="Recomendado añadir">{a.missingRecommended.join(', ')}</Notice>}
          {a.warnings.map((w) => <Notice key={w} tone="warn" className="mb-2">{w}</Notice>)}
          {!a.missingRequired.length && !a.warnings.length && <Notice tone="success" className="mb-2">Composición coherente para el modelo conceptual.</Notice>}
          <div className="space-y-2 text-sm">
            {(Object.entries(a.indices) as [string, number][]).map(([k, v]) => <div key={k}><div className="flex justify-between"><span className="capitalize">{k}</span><span className="tabular-nums">{v}/100</span></div><Progress value={v / 100} label={k} /></div>)}
          </div>
          <p className="mt-2 text-xs text-slate-500">Índices ilustrativos 0–100 calculados por reglas: no son mediciones ni predicciones de laboratorio.</p>
        </Card>
        <Card>
          <Field label="Nombre" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
          <Button className="mt-2 w-full" variant="secondary" onClick={() => lab.saveFormulation({ name, form, components: comps })}><Save className="h-4 w-4" /> Guardar en este dispositivo</Button>
          {lab.formulations.length > 0 && <ul className="mt-3 space-y-1 text-sm">{lab.formulations.slice(0, 6).map((f) => <li key={f.id} className="flex items-center gap-2"><button type="button" className="min-w-0 flex-1 truncate text-left text-brand-600 hover:underline dark:text-brand-300" onClick={() => { setForm(f.form as DosageFormId); setComps(f.components); setName(f.name); }}>{f.name}</button><span className="text-xs text-slate-500">{dateEs(f.savedAt.slice(0, 10))}</span><button type="button" aria-label={`Borrar ${f.name}`} onClick={() => lab.removeFormulation(f.id)}><Trash2 className="h-3.5 w-3.5" /></button></li>)}</ul>}
        </Card>
      </div>
    </div>
  );
}

export default function FormulationPage() {
  const [tab, setTab] = useState<Tab>('studio');
  const [nw, setNw] = useState({ D: 7, A: 10, h: 50, V: 900, Cs: 0.5, dose: 200 });
  const [st, setSt] = useState({ r: 10, rhoP: 1300, rhoF: 1000, eta: 1 });
  const [hl, setHl] = useState({ req: 10, a: 15, b: 4.3, massA: 50 });
  const [ar, setAr] = useState({ k40: 0.004, ea: 83, T: 25 });

  const dis = useMemo(() => noyesWhitney({ D: nw.D * 1e-10, A: nw.A * 1e-4, h: nw.h * 1e-6, V: nw.V * 1e-6, Cs: nw.Cs, dose: nw.dose * 1e-6 }, 3600), [nw]);
  const v = stokesVelocity(st.r * 1e-6, st.rhoP, st.rhoF, st.eta * 1e-3);
  const blend = hlbBlend(hl.req, hl.a, hl.b);
  const mixHlb = hlbMix([{ hlb: hl.a, mass: hl.massA }, { hlb: hl.b, mass: 100 - hl.massA }]);
  const kT = arrheniusExtrapolate(ar.k40, 313.15, ar.T + 273.15, ar.ea * 1000);
  const arrPts = useMemo(() => Array.from({ length: 41 }, (_, i) => { const T = 5 + i; return { T, t90: t90FirstOrder(arrheniusExtrapolate(ar.k40, 313.15, T + 273.15, ar.ea * 1000)) / 30.44 }; }), [ar]);

  return (
    <div>
      <PageHeader icon={<FlaskConical className="h-5 w-5" />} eyebrow="Experiencia B · Laboratorio" title="Farmacotecnia — Formulation Studio" subtitle="Construye formulaciones conceptuales y explora los modelos físicos clásicos de la farmacia galénica." />
      <Tabs label="Herramientas de farmacotecnia" value={tab} onChange={setTab} tabs={[{ value: 'studio', label: 'Formulation Studio' }, { value: 'disolucion', label: 'Disolución (Noyes–Whitney)' }, { value: 'stokes', label: 'Sedimentación (Stokes)' }, { value: 'hlb', label: 'Emulsiones (HLB)' }, { value: 'estabilidad', label: 'Estabilidad (Arrhenius)' }]} />
      {tab === 'studio' && <Studio />}
      {tab === 'disolucion' && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-4">
            <SliderField label="Coef. de difusión D" value={nw.D} min={1} max={20} step={0.5} unit="×10⁻¹⁰ m²/s" onChange={(x) => setNw({ ...nw, D: x })} />
            <SliderField label="Área superficial A" value={nw.A} min={1} max={100} step={1} unit="cm²" onChange={(x) => setNw({ ...nw, A: x })} hint="Menor tamaño de partícula → mayor área" />
            <SliderField label="Capa de difusión h" value={nw.h} min={5} max={200} step={5} unit="µm" onChange={(x) => setNw({ ...nw, h: x })} hint="La agitación reduce h" />
            <SliderField label="Volumen del medio V" value={nw.V} min={100} max={1000} step={50} unit="mL" onChange={(x) => setNw({ ...nw, V: x })} />
            <SliderField label="Solubilidad Cs" value={nw.Cs} min={0.01} max={5} step={0.01} unit="g/L" onChange={(x) => setNw({ ...nw, Cs: x })} />
            <SliderField label="Dosis" value={nw.dose} min={10} max={1000} step={10} unit="mg" onChange={(x) => setNw({ ...nw, dose: x })} />
          </Card>
          <div className="min-w-0 space-y-4">
            <Card><SimLineChart ariaLabel="Perfil de disolución" data={dis.points.map((p) => ({ t: p.t / 60, pct: p.pct }))} xKey="t" xLabel="Tiempo (min)" yLabel="% disuelto" series={[{ key: 'pct', label: '% disuelto', color: '#06b6d4' }]} yDomain={[0, 100]} /></Card>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="k = D·A/(h·V)" value={`${fmt(dis.k * 60, 3)} min⁻¹`} />
              <Stat label="Máximo disoluble" value={`${fmt(dis.maxPct, 3)} %`} tone={dis.maxPct < 100 ? 'warn' : 'good'} />
              <Stat label="Condiciones sink" value={dis.sink ? 'Sí' : 'No'} hint="Dosis < 20 % de Cs·V" />
              <Stat label="% a 30 min" value={`${fmt(dis.points[30]?.pct ?? 0, 3)} %`} />
            </div>
          </div>
        </div>
      )}
      {tab === 'stokes' && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-4">
            <SliderField label="Radio de partícula" value={st.r} min={0.5} max={50} step={0.5} unit="µm" onChange={(x) => setSt({ ...st, r: x })} />
            <SliderField label="Densidad de partícula" value={st.rhoP} min={900} max={2500} step={10} unit="kg/m³" onChange={(x) => setSt({ ...st, rhoP: x })} />
            <SliderField label="Densidad del medio" value={st.rhoF} min={800} max={1400} step={10} unit="kg/m³" onChange={(x) => setSt({ ...st, rhoF: x })} />
            <SliderField label="Viscosidad del medio" value={st.eta} min={0.5} max={500} step={0.5} unit="mPa·s" onChange={(x) => setSt({ ...st, eta: x })} hint="Agua ≈ 1 mPa·s a 20 °C" />
          </Card>
          <Card>
            <Formula>v = 2·r²·(ρp − ρf)·g / (9·η)</Formula>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Stat label="Velocidad" value={`${fmt(v * 1e6 * 3600, 4)} µm/h`} hint={v < 0 ? 'Negativa: la partícula asciende (cremado)' : undefined} />
              <Stat label="Tiempo para recorrer 1 cm" value={v > 0 ? `${fmt(0.01 / v / 3600, 3)} h` : '—'} />
            </div>
            <Notice className="mt-3">Duplicar el radio cuadruplica la velocidad. Aumentar la viscosidad (p. ej., con CMC) y reducir la diferencia de densidades estabiliza una suspensión. La ley supone partículas esféricas, diluidas y en régimen laminar.</Notice>
          </Card>
        </div>
      )}
      {tab === 'hlb' && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-4">
            <SliderField label="HLB requerido por la fase oleosa" value={hl.req} min={3} max={18} step={0.1} onChange={(x) => setHl({ ...hl, req: x })} />
            <SliderField label="HLB del tensioactivo A" value={hl.a} min={1} max={20} step={0.1} onChange={(x) => setHl({ ...hl, a: x })} hint="Ej.: polisorbato 80 ≈ 15" />
            <SliderField label="HLB del tensioactivo B" value={hl.b} min={1} max={20} step={0.1} onChange={(x) => setHl({ ...hl, b: x })} hint="Ej.: Span 80 ≈ 4,3" />
            <SliderField label="Proporción en masa de A" value={hl.massA} min={0} max={100} step={1} unit="%" onChange={(x) => setHl({ ...hl, massA: x })} />
          </Card>
          <Card>
            <Formula>HLB_mezcla = fA·HLB_A + fB·HLB_B · fA = (HLB_req − HLB_B)/(HLB_A − HLB_B)</Formula>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Stat label="HLB de tu mezcla" value={fmt(mixHlb, 3)} tone={Math.abs(mixHlb - hl.req) < 0.5 ? 'good' : 'warn'} />
              <Stat label="% de A necesario" value={blend === null ? 'Inalcanzable' : `${fmt(blend * 100, 3)} %`} hint={blend === null ? 'El HLB requerido no está entre HLB_A y HLB_B' : undefined} />
            </div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">HLB 3–6: emulsiones agua en aceite (A/O). HLB 8–18: emulsiones aceite en agua (O/A).</p>
          </Card>
        </div>
      )}
      {tab === 'estabilidad' && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-4">
            <SliderField label="k a 40 °C (estudio acelerado)" value={ar.k40} min={0.0005} max={0.05} step={0.0005} onChange={(x) => setAr({ ...ar, k40: x })} format={(x) => fmt(x, 3)} hint="Constante de primer orden por día (ficticia)" />
            <SliderField label="Energía de activación Ea" value={ar.ea} min={40} max={150} step={1} unit="kJ/mol" onChange={(x) => setAr({ ...ar, ea: x })} />
            <SliderField label="Temperatura de almacenamiento" value={ar.T} min={2} max={45} step={1} unit="°C" onChange={(x) => setAr({ ...ar, T: x })} />
          </Card>
          <div className="min-w-0 space-y-4">
            <Card><SimLineChart ariaLabel="t90 frente a temperatura" data={arrPts} xKey="T" xLabel="Temperatura (°C)" yLabel="t90 (meses)" logY series={[{ key: 't90', label: 't90 estimado', color: '#f59e0b' }]} refLines={[{ x: ar.T, label: `${ar.T} °C` }]} xDomain={[5, 45]} /></Card>
            <div className="grid grid-cols-3 gap-3">
              <Stat label={`k a ${ar.T} °C`} value={`${fmt(kT, 3)} d⁻¹`} />
              <Stat label="t90 = ln(10/9)/k" value={`${fmt(t90FirstOrder(kT), 3)} días`} />
              <Stat label="≈ meses" value={fmt(t90FirstOrder(kT) / 30.44, 3)} />
            </div>
            <Notice tone="warn">Extrapolación didáctica con Arrhenius: la vida útil real se establece con estudios de estabilidad formales (ICH Q1A) y no por extrapolación aislada.</Notice>
          </div>
        </div>
      )}
    </div>
  );
}
