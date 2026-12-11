import { useMemo, useState } from 'react';
import { Skull } from 'lucide-react';
import { PageHeader, Card, Tabs, SliderField, Stat, Notice, Formula, SectionTitle, Badge } from '@/components/ui';
import { SimLineChart } from '@/components/charts/LineChartCard';
import { quantalResponse, safetyIndices, michaelisMenten, doseForFraction } from '@/engines/toxicologyEngine';
import { logSpace } from '@/engines/pdEngine';
import { fmt } from '@/lib/format';

const ANTIDOTES = [
  { tox: 'Paracetamol (sobredosis)', antidote: 'N-acetilcisteína', concept: 'Repone glutatión y favorece la detoxificación del metabolito NAPQI.' },
  { tox: 'Opioides', antidote: 'Naloxona', concept: 'Antagonista competitivo de receptores opioides: desplaza al agonista.' },
  { tox: 'Benzodiacepinas', antidote: 'Flumazenil', concept: 'Antagonista competitivo del sitio benzodiacepínico del receptor GABA-A; su uso tiene riesgos (convulsiones) y restricciones.' },
  { tox: 'Anticoagulantes cumarínicos', antidote: 'Vitamina K (fitomenadiona)', concept: 'Permite reanudar la síntesis hepática de factores de coagulación dependientes de vitamina K.' },
  { tox: 'Heparina no fraccionada', antidote: 'Protamina', concept: 'Neutralización química por formación de un complejo iónico estable.' },
  { tox: 'Organofosforados', antidote: 'Atropina (y oximas, según el caso)', concept: 'Antagonismo muscarínico de los efectos del exceso de acetilcolina.' },
  { tox: 'Digoxina', antidote: 'Fragmentos Fab antidigoxina', concept: 'Unión de alta afinidad que secuestra el fármaco libre.' },
];

export default function ToxicologyPage() {
  const [tab, setTab] = useState<'cuantal' | 'mm' | 'antidotos'>('cuantal');
  const [ed50, setEd50] = useState(10);
  const [td50, setTd50] = useState(120);
  const [sE, setSE] = useState(3);
  const [sT, setST] = useState(3);
  const [c0, setC0] = useState(40);
  const [vmax, setVmax] = useState(8);
  const [km, setKm] = useState(10);

  const data = useMemo(() => logSpace(0.5, 2000, 160).map((d) => ({ d, eficacia: quantalResponse(d, ed50, sE) * 100, toxicidad: quantalResponse(d, td50, sT) * 100 })), [ed50, td50, sE, sT]);
  const idx = safetyIndices(ed50, td50, sE, sT);
  const mm = useMemo(() => michaelisMenten(c0, vmax, km, 24), [c0, vmax, km]);

  return (
    <div>
      <PageHeader icon={<Skull className="h-5 w-5" />} eyebrow="Experiencia C · Clínica" title="Toxicología" subtitle="Relaciones dosis-respuesta cuantales, márgenes de seguridad y cinética no lineal con compuestos ficticios." />
      <Notice tone="danger" className="mb-4" title="Uso educativo">Los compuestos de esta sección son ficticios. No se proporcionan dosis tóxicas ni letales de sustancias reales. Ante una posible intoxicación real, contacta de inmediato con los servicios de emergencia o el centro de información toxicológica de tu país.</Notice>
      <Tabs label="Secciones de toxicología" value={tab} onChange={setTab} tabs={[{ value: 'cuantal', label: 'Dosis-respuesta cuantal' }, { value: 'mm', label: 'Cinética de saturación' }, { value: 'antidotos', label: 'Antídotos (conceptual)' }]} />
      {tab === 'cuantal' && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-4">
            <SliderField label="DE50 (efecto deseado)" value={ed50} min={1} max={100} step={1} unit="u" onChange={setEd50} />
            <SliderField label="Pendiente de eficacia" value={sE} min={0.5} max={8} step={0.1} onChange={setSE} />
            <SliderField label="DT50 (efecto tóxico)" value={td50} min={2} max={1000} step={1} unit="u" onChange={setTd50} />
            <SliderField label="Pendiente de toxicidad" value={sT} min={0.5} max={8} step={0.1} onChange={setST} />
          </Card>
          <div className="min-w-0 space-y-4">
            <Card><SimLineChart ariaLabel="Curvas cuantales de eficacia y toxicidad" data={data} xKey="d" logX xLabel="Dosis (unidades ficticias)" yLabel="% de individuos que responden" series={[{ key: 'eficacia', label: 'Efecto terapéutico', color: '#10b981' }, { key: 'toxicidad', label: 'Efecto tóxico', color: '#e11d48' }]} yDomain={[0, 100]} /></Card>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Índice terapéutico" value={fmt(idx.ti, 3)} hint="DT50 / DE50" tone={idx.ti >= 10 ? 'good' : 'warn'} />
              <Stat label="Margen de seguridad" value={fmt(idx.csm, 3)} hint="DT1 / DE99" tone={idx.csm >= 1 ? 'good' : 'bad'} />
              <Stat label="DE99" value={fmt(doseForFraction(0.99, ed50, sE), 3)} />
              <Stat label="DT1" value={fmt(doseForFraction(0.01, td50, sT), 3)} />
            </div>
            <Notice>Con pendientes distintas, un índice terapéutico aceptable puede ocultar solapamiento de curvas: por eso se usa también DT1/DE99.{idx.csm < 1 && <Badge tone="rose" className="ml-2">Solapamiento</Badge>}</Notice>
            <Formula>P(d) = 1 / (1 + (D50/d)^pendiente) · IT = DT50/DE50 · MS = DT1/DE99</Formula>
          </div>
        </div>
      )}
      {tab === 'mm' && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-4">
            <SliderField label="Concentración inicial C₀" value={c0} min={1} max={200} step={1} unit="mg/L" onChange={setC0} />
            <SliderField label="Vmax" value={vmax} min={0.5} max={30} step={0.5} unit="mg/L/h" onChange={setVmax} />
            <SliderField label="Km" value={km} min={0.5} max={100} step={0.5} unit="mg/L" onChange={setKm} />
          </Card>
          <div className="min-w-0 space-y-4">
            <Card><SectionTitle hint="Integración numérica RK4">Eliminación saturable frente a lineal</SectionTitle><SimLineChart ariaLabel="Michaelis-Menten frente a lineal" data={mm} xKey="t" xLabel="Tiempo (h)" yLabel="C (mg/L)" series={[{ key: 'mm', label: 'Michaelis–Menten', color: '#e11d48' }, { key: 'linear', label: 'Aproximación lineal (ke = Vmax/Km)', color: '#64748b', dashed: true }]} /></Card>
            <div className="grid grid-cols-3 gap-3"><Stat label="C₀ / Km" value={fmt(c0 / km, 3)} hint={c0 > km ? 'Saturación: cinética ≈ orden cero' : 'Cinética ≈ primer orden'} tone={c0 > km ? 'warn' : 'good'} /><Stat label="C a 24 h (MM)" value={`${fmt(mm.at(-1)!.mm, 3)} mg/L`} /><Stat label="C a 24 h (lineal)" value={`${fmt(mm.at(-1)!.linear, 3)} mg/L`} /></div>
            <Formula>dC/dt = −Vmax · C / (Km + C)</Formula>
          </div>
        </div>
      )}
      {tab === 'antidotos' && (
        <Card>
          <SectionTitle hint="Mecanismos, sin dosis">Antídotos y su fundamento</SectionTitle>
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm"><thead><tr className="text-left text-xs text-slate-500"><th className="py-1.5">Intoxicación</th><th>Antídoto</th><th>Fundamento conceptual</th></tr></thead><tbody>{ANTIDOTES.map((a) => <tr key={a.tox} className="border-t border-slate-200/70 align-top dark:border-white/10"><td className="py-2 font-medium">{a.tox}</td><td>{a.antidote}</td><td className="text-slate-600 dark:text-slate-300">{a.concept}</td></tr>)}</tbody></table></div>
          <p className="mt-3 text-xs text-slate-500">Contenido de nivel de libro de texto con verificación de fuente pendiente. El manejo real de intoxicaciones corresponde a servicios especializados.</p>
        </Card>
      )}
    </div>
  );
}
