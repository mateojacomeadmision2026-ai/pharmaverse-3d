import { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Trophy, Lock, Trash2, Plus } from 'lucide-react';
import { PageHeader, Card, Stat, Progress, SectionTitle, Button, Badge } from '@/components/ui';
import { useProgress, ACHIEVEMENTS } from '@/stores/progressStore';
import { levelFromXp } from '@/engines/quizEngine';
import { LESSONS } from '@/data/academy/lessons';
import { MONOGRAPH_MAP } from '@/data/drugs/monographs';
import { cn } from '@/lib/cn';

export default function ProfilePage() {
  const p = useProgress();
  const lv = levelFromXp(p.xp);
  const [goal, setGoal] = useState('');
  const bestShift = p.shiftResults.reduce((m, s) => Math.max(m, s.score), 0);
  return (
    <div>
      <PageHeader icon={<User className="h-5 w-5" />} eyebrow="Tu progreso" title="Perfil" subtitle="Perfil local y anónimo: no hay cuentas ni servidores. Tus datos viven solo en este navegador." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-baseline justify-between"><p className="text-3xl font-semibold">Nivel {lv.level}</p><p className="text-sm text-slate-500">{p.xp} XP</p></div>
          <div className="mt-3"><Progress value={lv.progress} label={`${lv.current}/${lv.next} XP para el nivel ${lv.level + 1}`} /></div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Lecciones" value={`${p.completedLessons.length}/${LESSONS.length}`} />
            <Stat label="Exámenes" value={p.quizAttempts.length} />
            <Stat label="Casos" value={p.caseResults.length} />
            <Stat label="Turnos" value={p.shiftResults.length} hint={p.shiftResults.length ? `Mejor: ${Math.round(bestShift)} %` : undefined} />
          </div>
        </Card>
        <Card>
          <SectionTitle>Metas</SectionTitle>
          <ul className="space-y-2">
            {p.goals.map((g) => (
              <li key={g.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" id={`goal-${g.id}`} checked={g.done} onChange={() => p.toggleGoal(g.id)} />
                <label htmlFor={`goal-${g.id}`} className={cn('flex-1', g.done && 'text-slate-400 line-through')}>{g.text}</label>
                <button type="button" aria-label={`Eliminar meta: ${g.text}`} className="rounded p-1 text-slate-400 hover:text-rose-500" onClick={() => p.removeGoal(g.id)}><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (goal.trim()) { p.addGoal(goal.trim()); setGoal(''); } }}>
            <label htmlFor="new-goal" className="sr-only">Nueva meta</label>
            <input id="new-goal" className="input" placeholder="Nueva meta…" value={goal} onChange={(e) => setGoal(e.target.value)} maxLength={120} />
            <Button type="submit" size="sm" aria-label="Añadir meta"><Plus className="h-4 w-4" /></Button>
          </form>
        </Card>
      </div>
      <div className="mt-6"><SectionTitle>Logros</SectionTitle></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(ACHIEVEMENTS).map(([id, a]) => { const got = p.achievements.includes(id); return (
          <Card key={id} as="article" className={cn(!got && 'opacity-60')}>
            <div className="flex items-center gap-2">{got ? <Trophy className="h-5 w-5 text-amber-500" /> : <Lock className="h-5 w-5 text-slate-400" />}<p className="font-semibold">{a.title}</p></div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{a.description}</p>
            <p className="mt-1 text-xs">{got ? <Badge tone="emerald">Desbloqueado</Badge> : <Badge>Bloqueado</Badge>}</p>
          </Card>
        ); })}
      </div>
      <div className="mt-6"><SectionTitle>Favoritos del atlas</SectionTitle></div>
      {p.favorites.length === 0 ? <p className="text-sm text-slate-500">Aún no tienes favoritos. Márcalos desde el <Link className="text-brand-600 underline dark:text-brand-300" to="/atlas">atlas</Link>.</p> : (
        <div className="flex flex-wrap gap-2">{p.favorites.map((id) => <Link key={id} to={`/atlas/${id}`} className="rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-700 hover:underline dark:bg-brand-500/15 dark:text-brand-200">{MONOGRAPH_MAP.get(id)?.dci ?? id}</Link>)}</div>
      )}
    </div>
  );
}
