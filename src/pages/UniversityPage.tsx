import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, CheckCircle2, Clock, Lock, Construction } from 'lucide-react';
import { PageHeader, Badge, Progress, Segmented } from '@/components/ui';
import { LESSONS, LEVEL_INFO } from '@/data/academy/lessons';
import { useProgress } from '@/stores/progressStore';
import { cn } from '@/lib/cn';

export default function UniversityPage() {
  const completed = useProgress((s) => s.completedLessons);
  const [level, setLevel] = useState<'1' | '2' | '3' | '4'>('1');
  const lvl = Number(level) as 1 | 2 | 3 | 4;
  const lessons = LESSONS.filter((l) => l.level === lvl);
  const done = lessons.filter((l) => completed.includes(l.id)).length;
  const available = LESSONS.filter((l) => l.status === 'completo').length;

  return (
    <div>
      <PageHeader icon={<GraduationCap className="h-5 w-5" />} eyebrow="Mi universidad farmacéutica" title="Ruta de aprendizaje" subtitle={`4 niveles × 8 temas. ${available} lecciones completas disponibles; las marcadas «en desarrollo» muestran objetivos y temario, pero su contenido aún no está escrito.`} />
      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        {([1, 2, 3, 4] as const).map((n) => {
          const ls = LESSONS.filter((l) => l.level === n);
          const d = ls.filter((l) => completed.includes(l.id)).length;
          return (
            <button key={n} type="button" onClick={() => setLevel(String(n) as '1')} className={cn('card p-4 text-left transition', lvl === n ? 'ring-2 ring-brand-500' : 'hover:shadow-lift')} aria-pressed={lvl === n}>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">Nivel {n}</p>
              <p className="font-semibold text-slate-900 dark:text-white">{LEVEL_INFO[n].title}</p>
              <div className="mt-2"><Progress value={d / ls.length} label={`Progreso nivel ${n}`} /></div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{d}/{ls.length} completadas</p>
            </button>
          );
        })}
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Nivel {lvl}: {LEVEL_INFO[lvl].title}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">{LEVEL_INFO[lvl].description}</p>
        </div>
        <Segmented label="Nivel" value={level} onChange={setLevel} options={[1, 2, 3, 4].map((n) => ({ value: String(n) as '1', label: `Nivel ${n}` }))} size="sm" />
      </div>
      <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">{done} de {lessons.length} lecciones completadas en este nivel.</p>
      <ol className="grid gap-3 md:grid-cols-2">
        {lessons.map((l, i) => {
          const isDone = completed.includes(l.id);
          const dev = l.status === 'en-desarrollo';
          return (
            <li key={l.id}>
              <Link to={`/universidad/${l.id}`} className="card flex h-full gap-4 p-4 transition hover:shadow-lift">
                <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-semibold', isDone ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : dev ? 'bg-slate-100 text-slate-500 dark:bg-white/5' : 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200')}>
                  {isDone ? <CheckCircle2 className="h-5 w-5" /> : dev ? <Lock className="h-4 w-4" /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">{l.title}</span>
                    {dev && <Badge tone="amber"><Construction className="h-3 w-3" /> En desarrollo</Badge>}
                  </span>
                  <span className="mt-0.5 block text-sm text-slate-600 dark:text-slate-300">{l.summary}</span>
                  <span className="mt-1.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400"><Clock className="h-3.5 w-3.5" /> {l.minutes} min{l.simulationLabel ? ` · Simulación: ${l.simulationLabel}` : ''}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
