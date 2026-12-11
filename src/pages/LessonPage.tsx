import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, FlaskConical, Construction, Target, BookOpen } from 'lucide-react';
import { PageHeader, Card, Button, Badge, Notice, SectionTitle } from '@/components/ui';
import { LESSON_MAP, LESSONS } from '@/data/academy/lessons';
import { REFERENCE_MAP } from '@/data/references/references';
import { QUESTIONS } from '@/data/questions/questions';
import { useProgress } from '@/stores/progressStore';
import { buildExam, gradeQuestion } from '@/engines/quizEngine';
import { QuestionCard } from '@/components/QuestionCard';
import type { Answer } from '@/engines/quizEngine';
import NotFoundPage from './NotFoundPage';

const LEVEL1 = LESSONS.filter((l) => l.level === 1).map((l) => l.id);

export default function LessonPage() {
  const { id = '' } = useParams();
  const lesson = LESSON_MAP.get(id);
  const progress = useProgress();
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [submitted, setSubmitted] = useState(false);
  const quiz = useMemo(() => (lesson?.quizModuleId ? buildExam(QUESTIONS, { modules: [lesson.quizModuleId], count: 3, seed: id.length * 31 + 7 }) : []), [lesson, id]);
  if (!lesson) return <NotFoundPage />;
  const done = progress.completedLessons.includes(lesson.id);
  const dev = lesson.status === 'en-desarrollo';
  const idx = LESSONS.findIndex((l) => l.id === lesson.id);
  const next = LESSONS.slice(idx + 1).find((l) => l.level === lesson.level);
  const correct = quiz.filter((q) => answers[q.id] && gradeQuestion(q, answers[q.id]!).correct).length;
  const canComplete = !dev && (quiz.length === 0 || (submitted && correct >= Math.ceil(quiz.length * 0.6)));

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/universidad" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"><ArrowLeft className="h-4 w-4" /> Universidad</Link>
      <PageHeader eyebrow={`Nivel ${lesson.level} · ${lesson.minutes} min`} title={lesson.title} subtitle={lesson.summary} actions={done ? <Badge tone="emerald"><CheckCircle2 className="h-3.5 w-3.5" /> Completada</Badge> : dev ? <Badge tone="amber"><Construction className="h-3.5 w-3.5" /> En desarrollo</Badge> : undefined} />
      {dev && <Notice tone="warn" title="Lección en desarrollo" className="mb-5">El temario y los objetivos están definidos, pero el contenido completo todavía no se ha redactado. No otorga XP hasta que esté disponible.</Notice>}
      <Card className="mb-5">
        <SectionTitle><span className="flex items-center gap-2"><Target className="h-4 w-4" /> Objetivos</span></SectionTitle>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-200">{lesson.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
      </Card>
      {lesson.sections.map((s) => (
        <Card key={s.heading} as="article" className="mb-4">
          <h2 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">{s.heading}</h2>
          <div className="prose-pv whitespace-pre-line text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">{s.body}</div>
        </Card>
      ))}
      {!!lesson.keyConcepts.length && (
        <Card className="mb-5">
          <SectionTitle><span className="flex items-center gap-2"><BookOpen className="h-4 w-4" /> Conceptos clave</span></SectionTitle>
          <dl className="grid gap-3 sm:grid-cols-2">
            {lesson.keyConcepts.map((k) => (
              <div key={k.term} className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                <dt className="font-medium text-slate-900 dark:text-white">{k.term}</dt>
                <dd className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{k.definition}</dd>
              </div>
            ))}
          </dl>
        </Card>
      )}
      {lesson.simulationRoute && (
        <Link to={lesson.simulationRoute} className="card mb-5 flex items-center gap-3 p-4 transition hover:shadow-lift">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300"><FlaskConical className="h-5 w-5" /></span>
          <span><span className="block text-xs text-slate-500">Simulación asociada</span><span className="font-medium text-slate-900 dark:text-white">{lesson.simulationLabel ?? 'Abrir simulación'}</span></span>
        </Link>
      )}
      {!dev && quiz.length > 0 && (
        <Card className="mb-5">
          <SectionTitle hint="≥ 60 % para completar">Autoevaluación</SectionTitle>
          <div className="space-y-4">
            {quiz.map((q, i) => <QuestionCard key={q.id} n={i + 1} q={q} answer={answers[q.id]} onAnswer={(a) => setAnswers((s) => ({ ...s, [q.id]: a }))} reveal={submitted} />)}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {!submitted ? <Button onClick={() => setSubmitted(true)} disabled={Object.keys(answers).length < quiz.length}>Comprobar respuestas</Button> : <>
              <p className="text-sm font-medium">{correct}/{quiz.length} correctas</p>
              <Button variant="secondary" onClick={() => { setAnswers({}); setSubmitted(false); }}>Reintentar</Button>
            </>}
          </div>
        </Card>
      )}
      {!!lesson.referenceIds.length && (
        <Card className="mb-5">
          <SectionTitle>Fuentes de consulta</SectionTitle>
          <ul className="space-y-1 text-sm">{lesson.referenceIds.map((r) => { const ref = REFERENCE_MAP.get(r); return ref ? <li key={r}>{ref.url ? <a href={ref.url} target="_blank" rel="noreferrer noopener" className="text-brand-600 underline-offset-2 hover:underline dark:text-brand-300">{ref.title}</a> : ref.title} <span className="text-slate-500">— {ref.publisher}</span></li> : null; })}</ul>
        </Card>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="success" disabled={done || !canComplete} onClick={() => progress.completeLesson(lesson.id, LEVEL1)}>
          <CheckCircle2 className="h-4 w-4" /> {done ? 'Lección completada' : 'Marcar como completada (+50 XP)'}
        </Button>
        {next && <Link to={`/universidad/${next.id}`} className="text-sm font-medium text-brand-600 dark:text-brand-300">Siguiente: {next.title} →</Link>}
      </div>
      {!done && !dev && !canComplete && quiz.length > 0 && <p className="mt-2 text-xs text-slate-500">Para completar la lección, aprueba la autoevaluación.</p>}
    </div>
  );
}
