import { Link } from 'react-router-dom';
import { ArrowRight, Store, LineChart, BookOpenText, GraduationCap, Atom, ClipboardList, Flame, Target } from 'lucide-react';
import { Card, Badge, Progress, SectionTitle, Stat } from '@/components/ui';
import { NAV_ITEMS } from '@/app/navigation';
import { useProgress } from '@/stores/progressStore';
import { usePharmacy } from '@/stores/pharmacyStore';
import { levelFromXp, dueReviews } from '@/engines/quizEngine';
import { LESSONS } from '@/data/academy/lessons';
import { inventoryReport } from '@/engines/inventoryEngine';
import { PRODUCTS } from '@/data/pharmacy/catalog';
import { todayIso } from '@/lib/format';

const FEATURED = [
  { to: '/farmacia', title: 'Abre la farmacia', text: 'Atiende un turno: revisa recetas, aplica FEFO y cuida la cadena de frío.', Icon: Store, grad: 'from-emerald-500 to-teal-500' },
  { to: '/farmacocinetica', title: 'Simula una curva PK', text: 'Ajusta dosis, Vd, CL y ka; compara escenarios y dosis múltiples.', Icon: LineChart, grad: 'from-cyan-500 to-brand-500' },
  { to: '/atlas', title: 'Explora el atlas', text: '44 monografías con filtros, favoritos y comparador.', Icon: BookOpenText, grad: 'from-pharma-500 to-fuchsia-500' },
  { to: '/laboratorio-molecular', title: 'Laboratorio 3D', text: 'Rota moléculas reales y resalta sus grupos funcionales.', Icon: Atom, grad: 'from-sky-500 to-indigo-500' },
];

export default function HomePage() {
  const p = useProgress();
  const ph = usePharmacy();
  const lvl = levelFromXp(p.xp);
  const nextLesson = LESSONS.find((l) => l.status === 'completo' && !p.completedLessons.includes(l.id));
  const due = dueReviews(p.review, todayIso()).length;
  const rep = ph.initialized ? inventoryReport({ batches: ph.batches, movements: ph.movements }, PRODUCTS, ph.simDate) : null;
  const lastShift = p.shiftResults.at(-1);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink-900 via-brand-950 to-ink-900 p-6 text-white shadow-lift sm:p-10">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-pharma-500/30 blur-3xl animate-float-slow" aria-hidden />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-sim-500/20 blur-3xl" aria-hidden />
        <div className="relative max-w-2xl">
          <Badge tone="sim" className="bg-white/10 text-cyan-100">Simulador educativo · 100 % local</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">La farmacia, el laboratorio y la clínica en un solo lugar.</h1>
          <p className="mt-3 text-base text-slate-300 sm:text-lg">Aprende ciencias farmacéuticas con simulaciones matemáticas reales, casos ficticios y una universidad virtual de cuatro niveles.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/farmacia" className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 font-medium text-slate-900 hover:bg-slate-100">Iniciar turno <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/universidad" className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/10 px-5 font-medium text-white ring-1 ring-white/20 hover:bg-white/15">Ir a la universidad</Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <div className="flex items-center justify-between"><p className="label">Tu nivel</p><Badge tone="brand">Nivel {lvl.level}</Badge></div>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">{p.xp} <span className="text-base font-normal text-slate-500">XP</span></p>
          <div className="mt-3"><Progress value={lvl.progress} label="Progreso al siguiente nivel" /></div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{lvl.next - lvl.current} XP para el nivel {lvl.level + 1}</p>
        </Card>
        <Card>
          <p className="label flex items-center gap-1.5"><GraduationCap className="h-4 w-4" /> Siguiente lección</p>
          {nextLesson ? (
            <>
              <p className="mt-2 font-semibold text-slate-900 dark:text-white">{nextLesson.title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{nextLesson.summary}</p>
              <Link to={`/universidad/${nextLesson.id}`} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-300">Continuar <ArrowRight className="h-4 w-4" /></Link>
            </>
          ) : <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Has completado todas las lecciones disponibles.</p>}
        </Card>
        <Card>
          <p className="label flex items-center gap-1.5"><Target className="h-4 w-4" /> Pendientes de hoy</p>
          <ul className="mt-2 space-y-2 text-sm">
            <li className="flex items-center justify-between"><span>Preguntas para repasar</span><Link to="/examenes" className="font-semibold text-brand-600 dark:text-brand-300">{due}</Link></li>
            <li className="flex items-center justify-between"><span>Lotes caducados en farmacia</span><span className={rep?.expiredBatches.length ? 'font-semibold text-rose-600 dark:text-rose-300' : 'font-semibold'}>{rep?.expiredBatches.length ?? '—'}</span></li>
            <li className="flex items-center justify-between"><span>Cadena de frío mal ubicada</span><span className={rep?.misplacedColdChain.length ? 'font-semibold text-amber-600 dark:text-amber-300' : 'font-semibold'}>{rep?.misplacedColdChain.length ?? '—'}</span></li>
            <li className="flex items-center justify-between"><span>Objetivos abiertos</span><Link to="/perfil" className="font-semibold">{p.goals.filter((g) => !g.done).length}</Link></li>
          </ul>
        </Card>
      </section>

      <section>
        <SectionTitle>Empieza por aquí</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {FEATURED.map((f) => (
            <Link key={f.to} to={f.to} className="card group p-5 transition-shadow hover:shadow-lift">
              <div className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${f.grad} text-white`}><f.Icon className="h-5 w-5" /></div>
              <p className="mt-3 font-semibold text-slate-900 dark:text-white">{f.title}</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{f.text}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-600 group-hover:gap-2 dark:text-brand-300">Abrir <ArrowRight className="h-4 w-4 transition-all" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle hint="Últimos registros">Actividad reciente</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Lecciones completadas" value={`${p.completedLessons.length}/${LESSONS.length}`} />
            <Stat label="Exámenes realizados" value={p.quizAttempts.length} />
            <Stat label="Casos resueltos" value={new Set(p.caseResults.map((c) => c.caseId)).size} />
          </div>
          {lastShift ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Flame className="h-4 w-4 text-amber-500" /> Último turno: {Math.round(lastShift.score)} % de acierto con {lastShift.patients} eventos atendidos.</p>
          ) : <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Aún no has completado un turno en la farmacia virtual.</p>}
        </Card>
        <Card>
          <SectionTitle>Casos clínicos</SectionTitle>
          <p className="text-sm text-slate-600 dark:text-slate-300">Doce casos ficticios con solicitud de información, decisiones y retroalimentación.</p>
          <Link to="/casos" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-300"><ClipboardList className="h-4 w-4" /> Ver casos</Link>
        </Card>
      </section>

      <section>
        <SectionTitle hint={`${NAV_ITEMS.length - 1} secciones`}>Todo PharmaVerse</SectionTitle>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {NAV_ITEMS.slice(1).map((n) => (
            <Link key={n.path} to={n.path} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200/70 transition hover:ring-brand-300 dark:bg-ink-900 dark:ring-white/10 dark:hover:ring-brand-400/40">
              <n.icon className="h-5 w-5 shrink-0 text-brand-600 dark:text-brand-300" aria-hidden />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-900 dark:text-white">{n.label}</span>
                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{n.description}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
