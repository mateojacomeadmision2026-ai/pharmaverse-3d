import { useMemo, useState } from 'react';
import { GraduationCap, RotateCcw } from 'lucide-react';
import { PageHeader, Card, Tabs, Button, Notice, SelectField, Badge, Stat, SectionTitle, EmptyState } from '@/components/ui';
import { QuestionCard } from '@/components/QuestionCard';
import { QUESTIONS, MODULE_LABELS } from '@/data/questions/questions';
import { buildExam, gradeQuestion, dueReviews, type Answer } from '@/engines/quizEngine';
import { useProgress } from '@/stores/progressStore';
import { dateEs, todayIso } from '@/lib/format';
import type { QuizQuestion } from '@/types';

const Q_MAP = new Map(QUESTIONS.map((q) => [q.id, q]));

function ExamRunner({ questions, moduleId, onExit }: { questions: QuizQuestion[]; moduleId: string; onExit: () => void }) {
  const recordQuiz = useProgress((s) => s.recordQuiz);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [submitted, setSubmitted] = useState(false);
  const results = questions.map((q) => ({ q, correct: answers[q.id] ? gradeQuestion(q, answers[q.id]!).correct : false }));
  const score = results.filter((r) => r.correct).length;
  const submit = () => {
    setSubmitted(true);
    recordQuiz({ moduleId, score, total: questions.length }, results.map((r) => ({ questionId: r.q.id, correct: r.correct })));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <div className="space-y-4">
      {submitted && (
        <Notice tone={score / questions.length >= 0.6 ? 'success' : 'warn'} title={`Resultado: ${score}/${questions.length} (${Math.round((score / questions.length) * 100)} %)`}>
          Se sumaron {score * 10} XP y las preguntas se programaron para repaso espaciado (las falladas vuelven antes).
        </Notice>
      )}
      {questions.map((q, i) => <QuestionCard key={q.id} n={i + 1} q={q} answer={answers[q.id]} onAnswer={(a) => setAnswers((s) => ({ ...s, [q.id]: a }))} reveal={submitted} />)}
      <div className="flex flex-wrap gap-2">
        {!submitted ? <Button onClick={submit}>Entregar ({Object.keys(answers).length}/{questions.length} respondidas)</Button> : <Button onClick={onExit}><RotateCcw className="h-4 w-4" /> Volver</Button>}
        {!submitted && <Button variant="ghost" onClick={onExit}>Cancelar</Button>}
      </div>
    </div>
  );
}

export default function ExamsPage() {
  const [tab, setTab] = useState<'practica' | 'acumulativo' | 'repaso' | 'historial'>('practica');
  const [moduleId, setModuleId] = useState(Object.keys(MODULE_LABELS)[0]!);
  const [count, setCount] = useState('10');
  const [difficulty, setDifficulty] = useState('todas');
  const [active, setActive] = useState<{ questions: QuizQuestion[]; moduleId: string } | null>(null);
  const review = useProgress((s) => s.review);
  const attempts = useProgress((s) => s.quizAttempts);
  const due = useMemo(() => dueReviews(review, todayIso()), [review]);
  const countsByModule = useMemo(() => {
    const m: Record<string, number> = {};
    for (const q of QUESTIONS) m[q.moduleId] = (m[q.moduleId] ?? 0) + 1;
    return m;
  }, []);

  const start = (mods: string[] | undefined, id: string, n: number) => {
    const diff = difficulty === 'todas' ? undefined : [Number(difficulty)];
    const qs = buildExam(QUESTIONS, { modules: mods, count: n, seed: Date.now() % 100000, difficulty: diff });
    if (qs.length) setActive({ questions: qs, moduleId: id });
  };

  if (active) return (
    <div>
      <PageHeader icon={<GraduationCap className="h-5 w-5" />} eyebrow="Evaluación" title={active.moduleId === 'acumulativo' ? 'Examen acumulativo' : active.moduleId === 'repaso' ? 'Repaso espaciado' : `Práctica: ${MODULE_LABELS[active.moduleId] ?? active.moduleId}`} />
      <ExamRunner questions={active.questions} moduleId={active.moduleId} onExit={() => setActive(null)} />
    </div>
  );

  return (
    <div>
      <PageHeader icon={<GraduationCap className="h-5 w-5" />} eyebrow="Evaluación" title="Exámenes" subtitle={`Banco de ${QUESTIONS.length} preguntas en ${Object.keys(MODULE_LABELS).length} módulos: opción múltiple, verdadero/falso, cálculo y asociación.`} />
      <Tabs label="Modos de examen" value={tab} onChange={setTab} tabs={[{ value: 'practica', label: 'Práctica por módulo' }, { value: 'acumulativo', label: 'Acumulativo' }, { value: 'repaso', label: `Repaso (${due.length})` }, { value: 'historial', label: 'Historial' }]} />
      {tab === 'practica' && (
        <Card className="max-w-xl space-y-4">
          <SelectField label="Módulo" value={moduleId} onChange={setModuleId} options={Object.entries(MODULE_LABELS).map(([v, l]) => ({ value: v, label: `${l} (${countsByModule[v] ?? 0})` }))} />
          <SelectField label="Dificultad" value={difficulty} onChange={setDifficulty} options={[{ value: 'todas', label: 'Todas' }, { value: '1', label: 'Básica' }, { value: '2', label: 'Intermedia' }, { value: '3', label: 'Avanzada' }]} />
          <SelectField label="Número de preguntas" value={count} onChange={setCount} options={['5', '10', '15'].map((v) => ({ value: v, label: v }))} />
          <Button onClick={() => start([moduleId], moduleId, Number(count))}>Comenzar práctica</Button>
          <p className="text-xs text-slate-500">Si el módulo tiene menos preguntas que las solicitadas (o ninguna con esa dificultad), se usan todas las disponibles.</p>
        </Card>
      )}
      {tab === 'acumulativo' && (
        <Card className="max-w-xl space-y-4">
          <p className="text-sm">Examen mixto de todos los módulos, en orden aleatorio reproducible por semilla.</p>
          <SelectField label="Número de preguntas" value={count} onChange={setCount} options={['10', '20', '30'].map((v) => ({ value: v, label: v }))} />
          <SelectField label="Dificultad" value={difficulty} onChange={setDifficulty} options={[{ value: 'todas', label: 'Todas' }, { value: '1', label: 'Básica' }, { value: '2', label: 'Intermedia' }, { value: '3', label: 'Avanzada' }]} />
          <Button onClick={() => start(undefined, 'acumulativo', Number(count))}>Comenzar examen acumulativo</Button>
        </Card>
      )}
      {tab === 'repaso' && (
        due.length === 0 ? <EmptyState title="No hay preguntas pendientes de repaso hoy">Las preguntas que respondes se programan con un algoritmo SM-2 simplificado: aciertos → intervalos más largos; errores → vuelven pronto.</EmptyState> : (
          <Card className="max-w-xl space-y-3">
            <p className="text-sm">Tienes <strong>{due.length}</strong> preguntas para repasar hoy.</p>
            <Button onClick={() => setActive({ questions: due.slice(0, 20).map((r) => Q_MAP.get(r.questionId)).filter((q): q is QuizQuestion => !!q), moduleId: 'repaso' })}>Repasar ahora (máx. 20)</Button>
          </Card>
        )
      )}
      {tab === 'historial' && (
        attempts.length === 0 ? <EmptyState title="Aún no has realizado exámenes" /> : (
          <Card>
            <div className="mb-4 grid grid-cols-3 gap-3">
              <Stat label="Intentos" value={attempts.length} />
              <Stat label="Promedio" value={`${Math.round((attempts.reduce((a, x) => a + x.score / Math.max(x.total, 1), 0) / attempts.length) * 100)} %`} />
              <Stat label="Preguntas en repaso" value={Object.keys(review).length} />
            </div>
            <SectionTitle>Últimos intentos</SectionTitle>
            <ul className="divide-y divide-slate-200/70 text-sm dark:divide-white/10">
              {[...attempts].reverse().slice(0, 30).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 py-2"><span>{a.moduleId === 'acumulativo' ? 'Acumulativo' : a.moduleId === 'repaso' ? 'Repaso' : MODULE_LABELS[a.moduleId] ?? a.moduleId}<span className="ml-2 text-xs text-slate-500">{dateEs(a.at)}</span></span><Badge tone={a.score / a.total >= 0.6 ? 'emerald' : 'amber'}>{a.score}/{a.total}</Badge></li>
              ))}
            </ul>
          </Card>
        )
      )}
    </div>
  );
}
