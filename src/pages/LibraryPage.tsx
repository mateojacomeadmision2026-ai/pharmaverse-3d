import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Library, ExternalLink, Search } from 'lucide-react';
import { PageHeader, Card, Tabs, Badge, Notice, SelectField, SectionTitle } from '@/components/ui';
import { REFERENCES } from '@/data/references/references';
import { GLOSSARY } from '@/data/academy/glossary';
import { PK_LIMITATIONS } from '@/engines/pkEngine';
import { PD_LIMITATIONS } from '@/engines/pdEngine';
import { normalize } from '@/lib/text';

const KIND_LABELS: Record<string, string> = { regulatoria: 'Regulatoria', 'base-de-datos': 'Base de datos', libro: 'Libro / compendio', articulo: 'Artículo', guia: 'Guía', software: 'Software' };

const OTHER_LIMITATIONS = [
  'Interacciones: catálogo didáctico limitado; la ausencia de una interacción en el detector NO significa que no exista.',
  'Farmacia virtual: precios, productos, lotes y pacientes son ficticios; el flujo se inspira en buenas prácticas generales, no en una normativa concreta.',
  'Laboratorio molecular: geometrías 3D generadas con un campo de fuerza (MMFF94s) a partir de estructuras 2D; son conformaciones plausibles, no estructuras cristalográficas. La unión a receptores es una ilustración conceptual, no docking.',
  'Toxicología: no se muestran dosis tóxicas o letales ni pautas de antídotos; ante una intoxicación real se contacta a un centro de información toxicológica o a emergencias.',
  'Monografías: resúmenes educativos marcados como "verificación pendiente" hasta revisión editorial contra la ficha técnica oficial de cada jurisdicción.',
];

export default function LibraryPage() {
  const [tab, setTab] = useState<'fuentes' | 'glosario' | 'politica' | 'limitaciones' | 'jurisdicciones'>('fuentes');
  const [jur, setJur] = useState('todas');
  const [kind, setKind] = useState('todos');
  const [q, setQ] = useState('');
  const refs = REFERENCES.filter((r) => (jur === 'todas' || r.jurisdiction === jur) && (kind === 'todos' || r.kind === kind));
  const terms = useMemo(() => {
    const nq = normalize(q);
    return GLOSSARY.filter((g) => !nq || normalize(`${g.term} ${g.definition} ${(g.aliases ?? []).join(' ')}`).includes(nq)).sort((a, b) => a.term.localeCompare(b.term, 'es'));
  }, [q]);
  return (
    <div>
      <PageHeader icon={<Library className="h-5 w-5" />} eyebrow="Recursos" title="Biblioteca científica" subtitle="Fuentes reales y verificables, glosario, política editorial y limitaciones de los modelos." />
      <Tabs label="Secciones de la biblioteca" value={tab} onChange={setTab} tabs={[{ value: 'fuentes', label: 'Fuentes' }, { value: 'glosario', label: 'Glosario' }, { value: 'politica', label: 'Política editorial' }, { value: 'limitaciones', label: 'Limitaciones' }, { value: 'jurisdicciones', label: 'EE. UU. y Ecuador' }]} />
      {tab === 'fuentes' && (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:max-w-xl">
            <SelectField label="Jurisdicción" value={jur} onChange={setJur} options={[{ value: 'todas', label: 'Todas' }, ...['internacional', 'EE. UU.', 'UE', 'Ecuador'].map((v) => ({ value: v, label: v }))]} />
            <SelectField label="Tipo" value={kind} onChange={setKind} options={[{ value: 'todos', label: 'Todos' }, ...Object.entries(KIND_LABELS).map(([v, l]) => ({ value: v, label: l }))]} />
          </div>
          <p className="mb-2 text-sm text-slate-500">{refs.length} fuentes</p>
          <div className="grid gap-3 md:grid-cols-2">
            {refs.map((r) => (
              <Card key={r.id} as="article">
                <div className="flex flex-wrap gap-1.5"><Badge tone="brand">{KIND_LABELS[r.kind]}</Badge><Badge>{r.jurisdiction}</Badge></div>
                <p className="mt-2 font-medium">{r.title}</p>
                <p className="text-sm text-slate-500">{r.publisher}</p>
                {r.note && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.note}</p>}
                {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline dark:text-brand-300">Abrir fuente <ExternalLink className="h-3.5 w-3.5" /><span className="sr-only">(se abre en una pestaña nueva)</span></a>}
              </Card>
            ))}
          </div>
        </>
      )}
      {tab === 'glosario' && (
        <Card>
          <label htmlFor="glossary-q" className="label">Buscar término</label>
          <div className="relative mt-1 max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="glossary-q" className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="p. ej., biodisponibilidad" /></div>
          <dl className="mt-4 divide-y divide-slate-200/70 dark:divide-white/10">
            {terms.map((g) => (
              <div key={g.term} className="py-3"><dt className="font-medium">{g.term}{g.route && <Link to={g.route} className="ml-2 text-xs text-brand-600 hover:underline dark:text-brand-300">ir al módulo</Link>}</dt><dd className="text-sm text-slate-600 dark:text-slate-300">{g.definition}</dd></div>
            ))}
            {terms.length === 0 && <p className="py-3 text-sm text-slate-500">Sin resultados.</p>}
          </dl>
        </Card>
      )}
      {tab === 'politica' && (
        <Card className="prose-pv max-w-3xl">
          <h2>Política editorial</h2>
          <ul>
            <li><strong>No se inventan referencias.</strong> Solo se citan fuentes públicas identificables (agencias, bases de datos, guías ICH/OMS, artículos con DOI o PubMed, libros de texto como obras de consulta).</li>
            <li><strong>Estados de verificación:</strong> <em>verificado</em> (contrastado con fuente citada), <em>pendiente</em> (resumen educativo aún no revisado), <em>calculado</em> (resultado de un modelo matemático) y <em>ficticio</em> (pacientes, precios y escenarios inventados).</li>
            <li>Todo el contenido farmacológico de esta versión está marcado como <strong>pendiente</strong> de revisión editorial.</li>
            <li>Las fichas técnicas oficiales prevalecen siempre sobre cualquier resumen de esta plataforma.</li>
            <li>Las indicaciones, presentaciones y estados regulatorios cambian con el tiempo y entre países.</li>
          </ul>
          <h3>Seguridad</h3>
          <p>PHARMAVERSE 3D es un simulador educativo. No es un dispositivo médico, no sustituye la valoración de profesionales sanitarios y no debe usarse para decidir tratamientos reales.</p>
        </Card>
      )}
      {tab === 'limitaciones' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card><SectionTitle>Farmacocinética</SectionTitle><ul className="list-disc space-y-1 pl-5 text-sm">{PK_LIMITATIONS.map((l) => <li key={l}>{l}</li>)}</ul></Card>
          <Card><SectionTitle>Farmacodinamia</SectionTitle><ul className="list-disc space-y-1 pl-5 text-sm">{PD_LIMITATIONS.map((l) => <li key={l}>{l}</li>)}</ul></Card>
          <Card className="lg:col-span-2"><SectionTitle>Otros módulos</SectionTitle><ul className="list-disc space-y-1 pl-5 text-sm">{OTHER_LIMITATIONS.map((l) => <li key={l}>{l}</li>)}</ul></Card>
        </div>
      )}
      {tab === 'jurisdicciones' && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card as="article"><SectionTitle>Estados Unidos</SectionTitle><ul className="list-disc space-y-1 pl-5 text-sm"><li>Autoridad: FDA (Food and Drug Administration).</li><li>Fichas técnicas (prescribing information) consultables en DailyMed y Drugs@FDA.</li><li>Las advertencias en recuadro (<em>boxed warnings</em>) y los nombres comerciales son propios del mercado estadounidense.</li></ul></Card>
          <Card as="article"><SectionTitle>Ecuador</SectionTitle><ul className="list-disc space-y-1 pl-5 text-sm"><li>Autoridad: ARCSA (Agencia Nacional de Regulación, Control y Vigilancia Sanitaria).</li><li>El registro sanitario, las presentaciones disponibles y las condiciones de venta deben verificarse en ARCSA.</li><li>Un medicamento aprobado en EE. UU. puede no estar registrado en Ecuador, o tener otras indicaciones o presentaciones.</li></ul></Card>
          <Notice className="md:col-span-2" tone="warn">Esta plataforma no afirma el estado regulatorio de ningún medicamento en ninguna jurisdicción. Consulta siempre la fuente oficial vigente.</Notice>
        </div>
      )}
    </div>
  );
}
