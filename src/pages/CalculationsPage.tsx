import { useState, type ReactNode } from 'react';
import { Calculator, ArrowRightLeft } from 'lucide-react';
import { PageHeader, Card, Notice, Formula, SectionTitle, Button, Field, SelectField, Stat } from '@/components/ui';
import { percentWV, molarity, dilution, mixConcentration, halfLifeCalc, clearanceCalc, clearanceFromAuc, vdCalc, fitMonoexponential, descriptiveStats, bioequivalence, cockcroftGault, type CalcResult } from '@/engines/calculatorEngine';
import { convert, unitsOf, UNITS, type Dimension } from '@/engines/units';
import { fmt } from '@/lib/format';
import { cn } from '@/lib/cn';

type CalcId = 'pv' | 'molar' | 'dil' | 'mix' | 'thalf' | 'cl' | 'clauc' | 'vd' | 'fit' | 'stats' | 'be' | 'cg' | 'units';
const CALCS: { id: CalcId; label: string; group: string }[] = [
  { id: 'units', label: 'Conversor de unidades', group: 'Básicos' },
  { id: 'pv', label: 'Porcentaje p/v', group: 'Básicos' },
  { id: 'molar', label: 'Molaridad', group: 'Básicos' },
  { id: 'dil', label: 'Diluciones C₁V₁ = C₂V₂', group: 'Básicos' },
  { id: 'mix', label: 'Mezcla de concentraciones', group: 'Básicos' },
  { id: 'thalf', label: 'Semivida y fracción remanente', group: 'Farmacocinética' },
  { id: 'cl', label: 'Aclaramiento (ke·Vd)', group: 'Farmacocinética' },
  { id: 'clauc', label: 'Aclaramiento (F·D/AUC)', group: 'Farmacocinética' },
  { id: 'vd', label: 'Volumen de distribución', group: 'Farmacocinética' },
  { id: 'fit', label: 'Ajuste monoexponencial (datos)', group: 'Farmacocinética' },
  { id: 'stats', label: 'Estadística descriptiva', group: 'Estadística' },
  { id: 'be', label: 'Bioequivalencia conceptual', group: 'Estadística' },
  { id: 'cg', label: 'Cockcroft–Gault (casos ficticios)', group: 'Clínica' },
];

const num = (s: string) => (s.trim() === '' ? null : Number(s.replace(',', '.')));
const nums = (s: string) => s.split(/[\s;]+/).map((x) => Number(x.replace(',', '.'))).filter((x) => Number.isFinite(x));

function Result({ r, error, formula, example }: { r: CalcResult | null; error: string | null; formula: string; example: ReactNode }) {
  return (
    <div className="space-y-3">
      <Formula>{formula}</Formula>
      {error && <Notice tone="danger">{error}</Notice>}
      {r && (
        <div className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-400/20">
          <p className="text-2xl font-semibold tabular-nums text-emerald-800 dark:text-emerald-200">{fmt(r.value, 5)} <span className="text-base font-normal">{r.unit}</span></p>
          <ol className="mt-2 list-decimal space-y-0.5 pl-5 text-sm text-slate-700 dark:text-slate-200">{r.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{r.check}</p>
        </div>
      )}
      <p className="text-xs text-slate-500"><strong>Ejemplo:</strong> {example}</p>
    </div>
  );
}

function useCalc() {
  const [r, setR] = useState<CalcResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => CalcResult) => { try { setR(fn()); setError(null); } catch (e) { setR(null); setError((e as Error).message); } };
  return { r, error, run };
}

function UnitsConverter() {
  const dims: Dimension[] = ['masa', 'volumen', 'cantidad', 'tiempo', 'masa/volumen', 'cantidad/volumen', 'volumen/tiempo', '1/tiempo'];
  const [dim, setDim] = useState<Dimension>('masa');
  const [from, setFrom] = useState('mg');
  const [to, setTo] = useState('g');
  const [val, setVal] = useState('500');
  const [freeFrom, setFreeFrom] = useState('mg');
  const [freeTo, setFreeTo] = useState('mL');
  const units = unitsOf(dim);
  let out: string;
  try { out = fmt(convert(Number(val.replace(',', '.')), from, to), 6); } catch (e) { out = (e as Error).message; }
  let freeOut: string;
  try { freeOut = `1 ${freeFrom} = ${fmt(convert(1, freeFrom, freeTo), 6)} ${freeTo}`; } catch (e) { freeOut = (e as Error).message; }
  const all = Object.keys(UNITS).map((u) => ({ value: u, label: `${u} (${UNITS[u]!.dim})` }));
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4 sm:items-end">
        <SelectField label="Magnitud" value={dim} onChange={(d) => { setDim(d as Dimension); const u = unitsOf(d as Dimension); setFrom(u[0]!); setTo(u[1] ?? u[0]!); }} options={dims.map((d) => ({ value: d, label: d }))} />
        <Field label="Valor" inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} />
        <SelectField label="De" value={from} onChange={setFrom} options={units.map((u) => ({ value: u, label: u }))} />
        <SelectField label="A" value={to} onChange={setTo} options={units.map((u) => ({ value: u, label: u }))} />
      </div>
      <p className="text-2xl font-semibold tabular-nums">{val} {from} = {out} {to}</p>
      <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
        <p className="mb-2 flex items-center gap-2 text-sm font-medium"><ArrowRightLeft className="h-4 w-4" /> Validación dimensional libre</p>
        <div className="grid gap-3 sm:grid-cols-2"><SelectField label="Unidad origen" value={freeFrom} onChange={setFreeFrom} options={all} /><SelectField label="Unidad destino" value={freeTo} onChange={setFreeTo} options={all} /></div>
        <p className={cn('mt-2 text-sm', freeOut.startsWith('Error') ? 'text-rose-600 dark:text-rose-300' : '')}>{freeOut}</p>
      </div>
    </div>
  );
}

export default function CalculationsPage() {
  const [active, setActive] = useState<CalcId>('units');
  const c = useCalc();
  const [f, setF] = useState<Record<string, string>>({});
  const v = (k: string, d = '') => f[k] ?? d;
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const [extra, setExtra] = useState<ReactNode>(null);
  const pick = (id: CalcId) => { setActive(id); c.run(() => { throw new Error(''); }); setExtra(null); };

  const body = (() => {
    switch (active) {
      case 'units': return <UnitsConverter />;
      case 'pv': return <><div className="grid gap-3 sm:grid-cols-2"><Field label="Masa de soluto (g)" value={v('m', '0.9')} onChange={set('m')} inputMode="decimal" /><Field label="Volumen final (mL)" value={v('vol', '100')} onChange={set('vol')} inputMode="decimal" /></div><Button className="my-3" onClick={() => c.run(() => percentWV(num(v('m', '0.9'))!, num(v('vol', '100'))!))}>Calcular</Button><Result {...c} formula="% p/v = g de soluto / mL de solución × 100" example="0,9 g de NaCl en 100 mL → 0,9 % p/v." /></>;
      case 'molar': return <><div className="grid gap-3 sm:grid-cols-3"><Field label="Masa (g)" value={v('m', '5.844')} onChange={set('m')} inputMode="decimal" /><Field label="Peso molecular (g/mol)" value={v('pm', '58.44')} onChange={set('pm')} inputMode="decimal" /><Field label="Volumen (L)" value={v('l', '1')} onChange={set('l')} inputMode="decimal" /></div><Button className="my-3" onClick={() => c.run(() => molarity(num(v('m', '5.844'))!, num(v('pm', '58.44'))!, num(v('l', '1'))!))}>Calcular</Button><Result {...c} formula="M = (m / PM) / V" example="5,844 g de NaCl (PM 58,44) en 1 L → 0,1 mol/L." /></>;
      case 'dil': return <><p className="mb-2 text-sm text-slate-600 dark:text-slate-300">Deja <strong>exactamente un campo vacío</strong>: será la incógnita. Usa unidades coherentes.</p><div className="grid gap-3 sm:grid-cols-4"><Field label="C₁" value={v('c1', '10')} onChange={set('c1')} inputMode="decimal" /><Field label="V₁" value={v('v1', '')} onChange={set('v1')} inputMode="decimal" /><Field label="C₂" value={v('c2', '2')} onChange={set('c2')} inputMode="decimal" /><Field label="V₂" value={v('v2', '500')} onChange={set('v2')} inputMode="decimal" /></div><Button className="my-3" onClick={() => c.run(() => dilution(num(v('c1', '10')), num(v('v1', '')), num(v('c2', '2')), num(v('v2', '500'))))}>Resolver</Button><Result {...c} formula="C₁·V₁ = C₂·V₂" example="Preparar 500 mL al 2 % desde una solución al 10 % → V₁ = 100 mL." /></>;
      case 'mix': return <><div className="grid gap-3 sm:grid-cols-4"><Field label="C₁" value={v('c1', '10')} onChange={set('c1')} /><Field label="V₁" value={v('v1', '100')} onChange={set('v1')} /><Field label="C₂" value={v('c2', '2')} onChange={set('c2')} /><Field label="V₂" value={v('v2', '300')} onChange={set('v2')} /></div><Button className="my-3" onClick={() => c.run(() => mixConcentration(num(v('c1', '10'))!, num(v('v1', '100'))!, num(v('c2', '2'))!, num(v('v2', '300'))!))}>Calcular</Button><Result {...c} formula="C_final = (C₁·V₁ + C₂·V₂) / (V₁ + V₂)" example="100 mL al 10 % + 300 mL al 2 % → 4 %." /></>;
      case 'thalf': return <><div className="grid gap-3 sm:grid-cols-2"><Field label="Semivida (h)" value={v('t', '6')} onChange={set('t')} /><Field label="Tiempo transcurrido (h)" value={v('e', '12')} onChange={set('e')} /></div><Button className="my-3" onClick={() => c.run(() => halfLifeCalc(num(v('t', '6'))!, num(v('e', '12'))!))}>Calcular</Button><Result {...c} formula="ke = ln2 / t½ · fracción remanente = e^(−ke·t) = (1/2)^(t/t½)" example="t½ = 6 h, a las 12 h queda el 25 %." /></>;
      case 'cl': return <><div className="grid gap-3 sm:grid-cols-2"><Field label="ke (h⁻¹)" value={v('k', '0.1')} onChange={set('k')} /><Field label="Vd (L)" value={v('vd', '50')} onChange={set('vd')} /></div><Button className="my-3" onClick={() => c.run(() => clearanceCalc(num(v('k', '0.1'))!, num(v('vd', '50'))!))}>Calcular</Button><Result {...c} formula="CL = ke · Vd" example="ke = 0,1 h⁻¹ y Vd = 50 L → CL = 5 L/h." /></>;
      case 'clauc': return <><div className="grid gap-3 sm:grid-cols-3"><Field label="Dosis (mg)" value={v('d', '500')} onChange={set('d')} /><Field label="AUC₀–∞ (mg·h/L)" value={v('a', '100')} onChange={set('a')} /><Field label="F (0–1)" value={v('f', '1')} onChange={set('f')} /></div><Button className="my-3" onClick={() => c.run(() => clearanceFromAuc(num(v('d', '500'))!, num(v('a', '100'))!, num(v('f', '1'))!))}>Calcular</Button><Result {...c} formula="CL = F · D / AUC₀–∞" example="500 mg IV con AUC 100 mg·h/L → CL = 5 L/h." /></>;
      case 'vd': return <><div className="grid gap-3 sm:grid-cols-2"><Field label="Dosis IV (mg)" value={v('d', '500')} onChange={set('d')} /><Field label="C₀ extrapolada (mg/L)" value={v('c', '10')} onChange={set('c')} /></div><Button className="my-3" onClick={() => c.run(() => vdCalc(num(v('d', '500'))!, num(v('c', '10'))!))}>Calcular</Button><Result {...c} formula="Vd = D / C₀" example="500 mg con C₀ = 10 mg/L → Vd = 50 L." /></>;
      case 'fit': return <><p className="mb-2 text-sm text-slate-600 dark:text-slate-300">Introduce pares «tiempo concentración» (uno por línea) de la fase log-lineal.</p><textarea aria-label="Datos tiempo concentración" className="input h-32 font-mono" value={v('pts', '1 9.05\n2 8.19\n4 6.70\n8 4.49\n12 3.01')} onChange={(e) => setF((s) => ({ ...s, pts: e.target.value }))} /><Field className="mt-2" label="Dosis IV (mg, opcional para Vd)" value={v('d', '500')} onChange={set('d')} /><Button className="my-3" onClick={() => { try { const pts = v('pts', '1 9.05\n2 8.19\n4 6.70\n8 4.49\n12 3.01').split('\n').map((l) => nums(l)).filter((x) => x.length >= 2).map(([t, cc]) => ({ t: t!, c: cc! })); const r = fitMonoexponential(pts, num(v('d', '500')) ?? undefined); setExtra(<div className="grid grid-cols-2 gap-3 md:grid-cols-5"><Stat label="ke" value={`${fmt(r.ke)} h⁻¹`} /><Stat label="t½" value={`${fmt(r.halfLife)} h`} /><Stat label="C₀" value={`${fmt(r.c0)} mg/L`} /><Stat label="Vd" value={r.vd ? `${fmt(r.vd)} L` : '—'} /><Stat label="R²" value={fmt(r.r2, 5)} tone={r.r2 > 0.98 ? 'good' : 'warn'} />{!r.valid && <Notice tone="danger" className="col-span-full">La pendiente no es negativa: los datos no describen una eliminación.</Notice>}</div>); } catch (e) { setExtra(<Notice tone="danger">{(e as Error).message}</Notice>); } }}>Ajustar</Button>{extra}<Formula className="mt-3">ln C = ln C₀ − ke·t  (regresión lineal por mínimos cuadrados)</Formula></>;
      case 'stats': return <><Field label="Valores separados por espacios o punto y coma" value={v('xs', '98.2 101.5 99.7 100.4 102.1 97.9')} onChange={set('xs')} /><Button className="my-3" onClick={() => { try { const s = descriptiveStats(nums(v('xs', '98.2 101.5 99.7 100.4 102.1 97.9'))); setExtra(<div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat label="n" value={s.n} /><Stat label="Media" value={fmt(s.mean, 5)} /><Stat label="Mediana" value={fmt(s.median, 5)} /><Stat label="DE (n − 1)" value={fmt(s.sd, 4)} /><Stat label="CV" value={`${fmt(s.cv * 100, 3)} %`} /><Stat label="EEM" value={fmt(s.sem, 4)} /><Stat label="Mín." value={fmt(s.min)} /><Stat label="Máx." value={fmt(s.max)} /></div>); } catch (e) { setExtra(<Notice tone="danger">{(e as Error).message}</Notice>); } }}>Calcular</Button>{extra}</>;
      case 'be': return <><p className="mb-2 text-sm text-slate-600 dark:text-slate-300">AUC (o Cmax) por sujeto, en el mismo orden para Test y Referencia (diseño pareado simplificado).</p><div className="grid gap-3 sm:grid-cols-2"><Field label="Test" value={v('t', '95 104 110 88 101 97 120 93')} onChange={set('t')} /><Field label="Referencia" value={v('r', '100 99 115 90 98 105 112 96')} onChange={set('r')} /></div><Button className="my-3" onClick={() => { try { const b = bioequivalence(nums(v('t', '95 104 110 88 101 97 120 93')), nums(v('r', '100 99 115 90 98 105 112 96'))); setExtra(<><div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat label="Razón de medias geométricas" value={`${fmt(b.gmr * 100, 4)} %`} /><Stat label="IC 90 % inferior" value={`${fmt(b.lower * 100, 4)} %`} /><Stat label="IC 90 % superior" value={`${fmt(b.upper * 100, 4)} %`} /><Stat label="Dentro de 80–125 %" value={b.bioequivalent ? 'Sí' : 'No'} tone={b.bioequivalent ? 'good' : 'bad'} /></div><Notice tone="warn" className="mt-3">Cálculo conceptual. Un estudio real emplea ANOVA con efectos de secuencia, periodo y sujeto según la guía regulatoria aplicable.</Notice></>); } catch (e) { setExtra(<Notice tone="danger">{(e as Error).message}</Notice>); } }}>Calcular</Button>{extra}<Formula className="mt-3">IC90 = exp( d̄ ± t₀,₉₅;n−1 · s_d/√n ),  d = ln T − ln R</Formula></>;
      case 'cg': return <><Notice tone="warn" className="mb-3">Solo para pacientes ficticios en ejercicios educativos. No introduzcas datos reales.</Notice><div className="grid gap-3 sm:grid-cols-4"><Field label="Edad (años)" value={v('age', '72')} onChange={set('age')} /><Field label="Peso (kg)" value={v('w', '65')} onChange={set('w')} /><Field label="Creatinina (mg/dL)" value={v('cr', '1.4')} onChange={set('cr')} /><SelectField label="Sexo" value={v('sex', 'F')} onChange={(x) => setF((s) => ({ ...s, sex: x }))} options={[{ value: 'F', label: 'Mujer' }, { value: 'M', label: 'Hombre' }]} /></div><Button className="my-3" onClick={() => c.run(() => cockcroftGault(num(v('age', '72'))!, num(v('w', '65'))!, num(v('cr', '1.4'))!, v('sex', 'F') as 'F'))}>Calcular</Button><Result {...c} formula="CrCl = (140 − edad) · peso / (72 · Cr) [× 0,85 en mujeres]" example="72 años, 65 kg, Cr 1,4 mg/dL, mujer → ≈ 37 mL/min." /></>;
    }
  })();

  return (
    <div>
      <PageHeader icon={<Calculator className="h-5 w-5" />} eyebrow="Experiencia B · Laboratorio" title="Cálculos farmacéuticos" subtitle="Cada calculadora muestra fórmula, pasos, comprobación y ejemplo. El conversor valida la coherencia dimensional." />
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <Card className="h-fit p-2 sm:p-2">
          <nav aria-label="Calculadoras">
            {['Básicos', 'Farmacocinética', 'Estadística', 'Clínica'].map((g) => (
              <div key={g} className="mb-2">
                <p className="px-2 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{g}</p>
                {CALCS.filter((x) => x.group === g).map((x) => <button key={x.id} type="button" aria-current={active === x.id} onClick={() => pick(x.id)} className={cn('block w-full rounded-lg px-2.5 py-1.5 text-left text-sm', active === x.id ? 'bg-brand-50 font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-200' : 'hover:bg-slate-100 dark:hover:bg-white/5')}>{x.label}</button>)}
              </div>
            ))}
          </nav>
        </Card>
        <Card><SectionTitle>{CALCS.find((x) => x.id === active)?.label}</SectionTitle>{body}</Card>
      </div>
    </div>
  );
}
