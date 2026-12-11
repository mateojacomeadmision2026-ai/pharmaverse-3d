import { useMemo, useState } from 'react';
import { TestTubes } from 'lucide-react';
import { PageHeader, Card, Tabs, SliderField, Stat, Notice, Formula, Segmented, Button, SectionTitle } from '@/components/ui';
import { SimLineChart } from '@/components/charts/LineChartCard';
import { fractionIonized, logD, beerLambert, linearRegression, retentionFactor, resolution, selectivity, chromatogram } from '@/engines/chemistryEngine';
import { createRng } from '@/lib/rng';
import { fmt } from '@/lib/format';

type Tab = 'ionizacion' | 'logd' | 'cromatografia' | 'espectro';

export default function ChemistryPage() {
  const [tab, setTab] = useState<Tab>('ionizacion');
  const [pKa, setPKa] = useState(4.5);
  const [type, setType] = useState<'acido' | 'base'>('acido');
  const [pH, setPH] = useState(7.4);
  const [logP, setLogP] = useState(3);
  const [tr1, setTr1] = useState(4.2);
  const [tr2, setTr2] = useState(5.0);
  const [w, setW] = useState(0.4);
  const [t0, setT0] = useState(1.0);
  const [eps, setEps] = useState(12000);
  const [seed, setSeed] = useState(1);
  const [unknownA, setUnknownA] = useState(0.42);

  const ion = useMemo(() => Array.from({ length: 141 }, (_, i) => { const x = i / 10; return { pH: x, ionizado: fractionIonized(x, pKa, type) * 100, neutro: (1 - fractionIonized(x, pKa, type)) * 100 }; }), [pKa, type]);
  const ld = useMemo(() => Array.from({ length: 141 }, (_, i) => { const x = i / 10; return { pH: x, logD: logD(logP, x, pKa, type) }; }), [logP, pKa, type]);
  const chrom = useMemo(() => chromatogram([{ tR: t0, w: 0.15, height: 8 }, { tR: tr1, w, height: 70 }, { tR: tr2, w, height: 55 }], 8, 600), [t0, tr1, tr2, w]);
  const k1 = retentionFactor(tr1, t0), k2 = retentionFactor(tr2, t0);
  const rs = resolution(tr1, tr2, w, w);
  const calib = useMemo(() => {
    const rng = createRng(seed);
    const xs = [0, 5, 10, 20, 30, 40];
    const ys = xs.map((c) => beerLambert(eps, 1, c * 1e-6) + (rng.next() - 0.5) * 0.01);
    return { xs, ys, fit: linearRegression(xs, ys) };
  }, [eps, seed]);
  const unknownC = (unknownA - calib.fit.intercept) / calib.fit.slope;

  return (
    <div>
      <PageHeader icon={<TestTubes className="h-5 w-5" />} eyebrow="Experiencia B · Laboratorio" title="Química farmacéutica" subtitle="Ionización (Henderson–Hasselbalch), lipofilia dependiente del pH, cromatografía y espectrofotometría UV-Vis." />
      <Tabs label="Herramientas de química" value={tab} onChange={setTab} tabs={[{ value: 'ionizacion', label: 'pKa e ionización' }, { value: 'logd', label: 'logP y logD' }, { value: 'cromatografia', label: 'Cromatografía' }, { value: 'espectro', label: 'Beer–Lambert' }]} />
      {(tab === 'ionizacion' || tab === 'logd') && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-4">
            <Segmented label="Tipo de fármaco" value={type} onChange={setType} options={[{ value: 'acido', label: 'Ácido débil' }, { value: 'base', label: 'Base débil' }]} />
            <SliderField label="pKa" value={pKa} min={1} max={13} step={0.1} onChange={setPKa} format={(v) => fmt(v, 3)} />
            <SliderField label="pH del medio" value={pH} min={0} max={14} step={0.1} onChange={setPH} format={(v) => fmt(v, 3)} hint="Estómago ≈ 1–3 · intestino ≈ 6–7,5 · plasma 7,4" />
            {tab === 'logd' && <SliderField label="logP (especie neutra)" value={logP} min={-2} max={6} step={0.1} onChange={setLogP} format={(v) => fmt(v, 2)} />}
          </Card>
          <div className="min-w-0 space-y-4">
            {tab === 'ionizacion' ? (
              <Card><SimLineChart ariaLabel="Fracción ionizada frente a pH" data={ion} xKey="pH" xLabel="pH" yLabel="% de la especie" series={[{ key: 'ionizado', label: 'Ionizado', color: '#e11d48' }, { key: 'neutro', label: 'No ionizado', color: '#3b6cf5' }]} refLines={[{ x: pKa, label: 'pKa' }, { x: pH, label: 'pH', color: '#059669' }]} xDomain={[0, 14]} yDomain={[0, 100]} /></Card>
            ) : (
              <Card><SimLineChart ariaLabel="logD frente a pH" data={ld} xKey="pH" xLabel="pH" yLabel="logD" series={[{ key: 'logD', label: 'logD', color: '#8b5cf6' }]} refLines={[{ y: logP, label: 'logP' }, { x: pH, label: 'pH', color: '#059669' }]} xDomain={[0, 14]} yDomain={['auto', 'auto']} /></Card>
            )}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="% ionizado a este pH" value={`${fmt(fractionIonized(pH, pKa, type) * 100, 4)} %`} />
              <Stat label="Razón ionizado/neutro" value={fmt(10 ** (type === 'acido' ? pH - pKa : pKa - pH), 3)} />
              <Stat label="logD a este pH" value={fmt(logD(logP, pH, pKa, type), 3)} />
              <Stat label="pH − pKa" value={fmt(pH - pKa, 3)} />
            </div>
            <Formula>{type === 'acido' ? 'Ácido: % ionizado = 100 / (1 + 10^(pKa − pH)) · logD = logP − log(1 + 10^(pH − pKa))' : 'Base: % ionizado = 100 / (1 + 10^(pH − pKa)) · logD = logP − log(1 + 10^(pKa − pH))'}</Formula>
            <Notice>Hipótesis de partición por pH: solo la especie neutra atraviesa membranas por difusión pasiva. Es una simplificación (pares iónicos, transportadores y área de absorción también influyen).</Notice>
          </div>
        </div>
      )}
      {tab === 'cromatografia' && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-4">
            <SliderField label="Tiempo muerto t₀" value={t0} min={0.5} max={2} step={0.05} unit="min" onChange={setT0} />
            <SliderField label="tR del analito 1" value={tr1} min={1.5} max={7} step={0.05} unit="min" onChange={setTr1} />
            <SliderField label="tR del analito 2" value={tr2} min={1.5} max={7.5} step={0.05} unit="min" onChange={setTr2} />
            <SliderField label="Ancho de pico en la base (w)" value={w} min={0.1} max={1.2} step={0.05} unit="min" onChange={setW} />
          </Card>
          <div className="min-w-0 space-y-4">
            <Card><SimLineChart ariaLabel="Cromatograma simulado" data={chrom} xKey="t" xLabel="Tiempo (min)" yLabel="Señal (u.a.)" series={[{ key: 'y', label: 'Detector', color: '#0891b2', width: 1.75 }]} xDomain={[0, 8]} /></Card>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="k₁ = (tR − t₀)/t₀" value={fmt(k1, 3)} />
              <Stat label="k₂" value={fmt(k2, 3)} />
              <Stat label="Selectividad α = k₂/k₁" value={fmt(selectivity(k1, k2), 3)} />
              <Stat label="Resolución Rs" value={fmt(rs, 3)} tone={Math.abs(rs) >= 1.5 ? 'good' : 'warn'} hint={Math.abs(rs) >= 1.5 ? 'Separación a línea base' : 'Rs < 1,5: picos solapados'} />
            </div>
            <Formula>Rs = 2·(tR₂ − tR₁) / (w₁ + w₂)</Formula>
          </div>
        </div>
      )}
      {tab === 'espectro' && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-4">
            <SliderField label="Absortividad molar ε" value={eps} min={1000} max={30000} step={500} unit="L·mol⁻¹·cm⁻¹" onChange={setEps} />
            <SliderField label="Absorbancia de la muestra problema" value={unknownA} min={0.01} max={0.6} step={0.005} onChange={setUnknownA} format={(v) => fmt(v, 3)} />
            <Button variant="secondary" onClick={() => setSeed((s) => s + 1)}>Repetir la curva (nuevo ruido)</Button>
          </Card>
          <div className="min-w-0 space-y-4">
            <Card>
              <SectionTitle>Curva de calibración (ruido simulado ±0,005 UA)</SectionTitle>
              <SimLineChart ariaLabel="Curva de calibración" data={calib.xs.map((x, i) => ({ c: x, medida: calib.ys[i], ajuste: calib.fit.intercept + calib.fit.slope * x }))} xKey="c" xLabel="Concentración (µmol/L)" yLabel="Absorbancia" series={[{ key: 'medida', label: 'Medida', color: '#e11d48', width: 1 }, { key: 'ajuste', label: 'Ajuste lineal', color: '#3b6cf5', dashed: true }]} />
            </Card>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Pendiente" value={`${fmt(calib.fit.slope, 4)} UA·L/µmol`} />
              <Stat label="Ordenada" value={fmt(calib.fit.intercept, 3)} />
              <Stat label="R²" value={fmt(calib.fit.r2, 5)} />
              <Stat label="Concentración problema" value={`${fmt(unknownC, 4)} µmol/L`} tone={unknownC > 40 ? 'warn' : undefined} hint={unknownC > 40 ? 'Fuera del rango calibrado: diluir' : 'Interpolada'} />
            </div>
            <Formula>A = ε · b · c   (b = 1 cm)</Formula>
          </div>
        </div>
      )}
    </div>
  );
}
