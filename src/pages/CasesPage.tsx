import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, CheckCircle2 } from 'lucide-react';
import { PageHeader, Badge, SelectField } from '@/components/ui';
import { CASES } from '@/data/cases/cases';
import { useProgress } from '@/stores/progressStore';

export default function CasesPage() {
  const results = useProgress((s) => s.caseResults);
  const [spec, setSpec] = useState('');
  const [level, setLevel] = useState('');
  const specs = [...new Set(CASES.map((c) => c.specialty))].sort();
  const list = CASES.filter((c) => (!spec || c.specialty === spec) && (!level || String(c.level) === level));
  const best = (id: string) => { const r = results.filter((x) => x.caseId === id); return r.length ? Math.max(...r.map((x) => x.score / x.total)) : null; };
  return (
    <div>
      <PageHeader icon={<ClipboardList className="h-5 w-5" />} eyebrow="Experiencia C · Clínica" title="Casos clínicos" subtitle={`${CASES.length} casos con pacientes ficticios. Solicita información, decide y justifica: recibirás retroalimentación detallada.`} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SelectField label="Especialidad" value={spec} onChange={setSpec} options={[{ value: '', label: 'Todas' }, ...specs.map((s) => ({ value: s, label: s }))]} />
        <SelectField label="Nivel" value={level} onChange={setLevel} options={[{ value: '', label: 'Todos' }, ...[1, 2, 3, 4].map((n) => ({ value: String(n), label: `Nivel ${n}` }))]} />
      </div>
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map((c) => {
          const b = best(c.id);
          return (
            <li key={c.id}>
              <Link to={`/casos/${c.id}`} className="card flex h-full flex-col p-4 transition hover:shadow-lift">
                <div className="flex flex-wrap gap-1.5"><Badge tone="emerald">{c.specialty}</Badge><Badge>Nivel {c.level}</Badge>{b !== null && <Badge tone="brand"><CheckCircle2 className="h-3 w-3" /> Mejor: {Math.round(b * 100)} %</Badge>}</div>
                <p className="mt-2 font-semibold text-slate-900 dark:text-white">{c.title}</p>
                <p className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-300">{c.objective}</p>
                <p className="mt-2 text-xs text-slate-500">{c.patient.name} · {c.patient.age} años</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
