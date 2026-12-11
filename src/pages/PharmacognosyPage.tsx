import { useMemo, useState } from 'react';
import { Leaf } from 'lucide-react';
import { PageHeader, Card, Tabs, Notice, SliderField, Stat, Formula, SectionTitle, Badge } from '@/components/ui';
import { SimLineChart } from '@/components/charts/LineChartCard';
import { fmt } from '@/lib/format';

const NATURAL = [
  { drug: 'Morfina', source: 'Papaver somniferum (adormidera)', type: 'Alcaloide', note: 'Aislada a comienzos del siglo XIX; modelo de los analgésicos opioides.' },
  { drug: 'Digoxina', source: 'Digitalis lanata', type: 'Glucósido cardiotónico', note: 'Inhibe la Na⁺/K⁺-ATPasa; estrecho margen terapéutico.' },
  { drug: 'Atropina', source: 'Atropa belladonna y otras solanáceas', type: 'Alcaloide tropánico', note: 'Antagonista muscarínico.' },
  { drug: 'Quinina', source: 'Corteza de Cinchona spp. (región andina)', type: 'Alcaloide quinolínico', note: 'Antipalúdico histórico de origen sudamericano.' },
  { drug: 'Ácido salicílico / salicina', source: 'Salix spp. (sauce)', type: 'Glucósido fenólico', note: 'Precursor histórico del ácido acetilsalicílico, que es semisintético.' },
  { drug: 'Paclitaxel', source: 'Taxus brevifolia (tejo del Pacífico)', type: 'Diterpeno', note: 'Estabiliza microtúbulos; hoy se obtiene por semisíntesis o cultivo celular.' },
  { drug: 'Artemisinina', source: 'Artemisia annua', type: 'Lactona sesquiterpénica (endoperóxido)', note: 'Base de los tratamientos combinados contra la malaria.' },
  { drug: 'Vincristina', source: 'Catharanthus roseus', type: 'Alcaloide indólico dimérico', note: 'Antineoplásico que inhibe la polimerización de tubulina.' },
  { drug: 'Colchicina', source: 'Colchicum autumnale', type: 'Alcaloide', note: 'Inhibe la polimerización de microtúbulos en neutrófilos.' },
  { drug: 'Metformina (origen conceptual)', source: 'Galega officinalis (galegina)', type: 'Guanidina', note: 'La metformina es sintética; la galegina inspiró las biguanidas.' },
];

const BIOTECH = [
  { name: 'Insulina humana recombinante', tech: 'ADN recombinante en E. coli o levaduras', note: 'Primer medicamento recombinante aprobado (década de 1980).' },
  { name: 'Anticuerpos monoclonales', tech: 'Hibridomas, cultivos de células de mamífero (p. ej., CHO)', note: 'Nomenclatura histórica: -ximab (quimérico), -zumab (humanizado), -umab (humano). La OMS ha modificado el esquema de sufijos en años recientes.' },
  { name: 'Vacunas recombinantes y de ARNm', tech: 'Expresión de antígenos o ARNm en nanopartículas lipídicas', note: 'El ARNm instruye a las células para producir el antígeno.' },
  { name: 'Biosimilares', tech: 'Desarrollo comparativo frente a un biológico de referencia', note: 'Alta similitud demostrada por ejercicios de comparabilidad; no son “genéricos” idénticos.' },
];

export default function PharmacognosyPage() {
  const [tab, setTab] = useState<'naturales' | 'extraccion' | 'biotec'>('naturales');
  const [K, setK] = useState(4);
  const [vAq, setVAq] = useState(100);
  const [vOrg, setVOrg] = useState(50);
  const [n, setN] = useState(3);
  const data = useMemo(() => Array.from({ length: 8 }, (_, i) => {
    const k = i + 1;
    const multi = 1 - Math.pow(vAq / (vAq + K * (vOrg / k)), k);
    const single = 1 - vAq / (vAq + K * vOrg);
    return { n: k, multiple: multi * 100, unica: single * 100 };
  }), [K, vAq, vOrg]);
  const ext = 1 - Math.pow(vAq / (vAq + K * vOrg), n);
  return (
    <div>
      <PageHeader icon={<Leaf className="h-5 w-5" />} eyebrow="Especialización" title="Farmacognosia y biotecnología" subtitle="Medicamentos de origen natural, extracción y medicamentos biotecnológicos." />
      <Tabs label="Secciones" value={tab} onChange={setTab} tabs={[{ value: 'naturales', label: 'Productos naturales' }, { value: 'extraccion', label: 'Simulador de extracción' }, { value: 'biotec', label: 'Biotecnología' }]} />
      {tab === 'naturales' && (
        <Card>
          <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm"><thead><tr className="text-left text-xs text-slate-500"><th className="py-1.5">Principio activo</th><th>Fuente</th><th>Tipo químico</th><th>Nota</th></tr></thead><tbody>{NATURAL.map((x) => <tr key={x.drug} className="border-t border-slate-200/70 align-top dark:border-white/10"><td className="py-2 font-medium">{x.drug}</td><td className="italic">{x.source}</td><td><Badge tone="emerald">{x.type}</Badge></td><td className="text-slate-600 dark:text-slate-300">{x.note}</td></tr>)}</tbody></table></div>
          <Notice className="mt-4" tone="warn">“Natural” no significa “seguro”: los productos de origen vegetal tienen efectos adversos e interacciones (p. ej., la hierba de San Juan es un inductor enzimático). Contenido con verificación de fuente pendiente.</Notice>
        </Card>
      )}
      {tab === 'extraccion' && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-4">
            <SliderField label="Coeficiente de reparto K (orgánica/acuosa)" value={K} min={0.2} max={20} step={0.1} onChange={setK} format={(v) => fmt(v, 3)} />
            <SliderField label="Volumen de fase acuosa" value={vAq} min={10} max={500} step={10} unit="mL" onChange={setVAq} />
            <SliderField label="Volumen total de disolvente orgánico" value={vOrg} min={10} max={500} step={10} unit="mL" onChange={setVOrg} />
            <SliderField label="Número de extracciones" value={n} min={1} max={8} step={1} onChange={setN} />
          </Card>
          <div className="min-w-0 space-y-4">
            <Card><SectionTitle hint="Mismo volumen total repartido en n porciones">Eficiencia de la extracción</SectionTitle><SimLineChart ariaLabel="Fracción extraída según número de extracciones" data={data} xKey="n" xLabel="Número de extracciones (volumen total constante)" yLabel="% extraído" series={[{ key: 'multiple', label: 'n extracciones con V/n', color: '#10b981' }, { key: 'unica', label: 'Una extracción con V', color: '#94a3b8', dashed: true }]} xDomain={[1, 8]} yDomain={[0, 100]} /></Card>
            <div className="grid grid-cols-2 gap-3"><Stat label={`% extraído con ${n} extracciones de ${vOrg} mL cada una`} value={`${fmt(ext * 100, 4)} %`} /><Stat label="% remanente en fase acuosa" value={`${fmt((1 - ext) * 100, 4)} %`} /></div>
            <Formula>Fracción remanente tras n extracciones = [Vaq / (Vaq + K·Vorg)]ⁿ</Formula>
          </div>
        </div>
      )}
      {tab === 'biotec' && (
        <div className="grid gap-3 md:grid-cols-2">{BIOTECH.map((b) => <Card key={b.name} as="article"><p className="font-semibold">{b.name}</p><p className="mt-1 text-sm"><strong>Tecnología:</strong> {b.tech}</p><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{b.note}</p></Card>)}
          <Notice className="md:col-span-2">Los medicamentos biológicos son sensibles a la temperatura y a la agitación: la cadena de frío que practicas en la farmacia virtual es especialmente crítica para ellos.</Notice>
        </div>
      )}
    </div>
  );
}
