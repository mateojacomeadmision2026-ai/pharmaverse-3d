import { useMemo } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { QuizQuestion } from '@/types';
import { gradeQuestion, type Answer } from '@/engines/quizEngine';
import { createRng, hashString } from '@/lib/rng';
import { cn } from '@/lib/cn';

/** Pregunta interactiva para los 4 tipos: opción múltiple, V/F, cálculo y asociación. */
export function QuestionCard({ q, n, answer, onAnswer, reveal }: { q: QuizQuestion; n: number; answer?: Answer; onAnswer: (a: Answer) => void; reveal: boolean }) {
  const result = reveal && answer ? gradeQuestion(q, answer) : null;
  const rights = useMemo(() => (q.pairs ? createRng(hashString(q.id)).shuffle(q.pairs.map((p) => p.right)) : []), [q]);
  const opts = q.type === 'verdadero-falso' ? ['Verdadero', 'Falso'] : q.options ?? [];

  return (
    <fieldset className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/70 dark:bg-white/5 dark:ring-white/10">
      <legend className="sr-only">Pregunta {n}</legend>
      <p className="font-medium text-slate-900 dark:text-white"><span className="mr-1 text-slate-400">{n}.</span>{q.prompt}</p>
      {(q.type === 'opcion-multiple' || q.type === 'verdadero-falso') && (
        <div className="mt-3 grid gap-2">
          {opts.map((o, i) => {
            const chosen = answer && 'index' in answer && answer.index === i;
            const isRight = reveal && i === q.answerIndex;
            return (
              <label key={i} className={cn('flex cursor-pointer items-start gap-2.5 rounded-xl bg-white px-3 py-2.5 text-sm ring-1 transition dark:bg-ink-900',
                isRight ? 'ring-emerald-400' : reveal && chosen ? 'ring-rose-400' : chosen ? 'ring-brand-500' : 'ring-slate-200 hover:ring-slate-300 dark:ring-white/10')}>
                <input type="radio" name={`q-${q.id}`} className="mt-0.5" checked={!!chosen} disabled={reveal} onChange={() => onAnswer({ type: q.type as 'opcion-multiple', index: i })} />
                <span>{o}</span>
              </label>
            );
          })}
        </div>
      )}
      {q.type === 'calculo' && (
        <div className="mt-3 flex items-center gap-2">
          <input
            type="number"
            inputMode="decimal"
            step="any"
            className="input max-w-48"
            aria-label={`Respuesta numérica en ${q.numericAnswer?.unit ?? ''}`}
            disabled={reveal}
            value={answer && 'value' in answer && Number.isFinite(answer.value) ? answer.value : ''}
            onChange={(e) => onAnswer({ type: 'calculo', value: e.target.value === '' ? Number.NaN : Number(e.target.value.replace(',', '.')) })}
          />
          <span className="text-sm text-slate-600 dark:text-slate-300">{q.numericAnswer?.unit}</span>
          {reveal && <span className="text-xs text-slate-500">Respuesta: {q.numericAnswer?.value} {q.numericAnswer?.unit} (±{Math.round((q.numericAnswer?.tolerance ?? 0) * 100)} %)</span>}
        </div>
      )}
      {q.type === 'asociacion' && q.pairs && (
        <div className="mt-3 grid gap-2">
          {q.pairs.map((p) => {
            const mapping = answer && 'mapping' in answer ? answer.mapping : {};
            const ok = reveal ? mapping[p.left] === p.right : null;
            return (
              <div key={p.left} className="grid items-center gap-2 sm:grid-cols-2">
                <span className="text-sm font-medium">{p.left}</span>
                <select
                  className={cn('input', ok === true && 'ring-emerald-400', ok === false && 'ring-rose-400')}
                  disabled={reveal}
                  value={mapping[p.left] ?? ''}
                  aria-label={`Asociar ${p.left}`}
                  onChange={(e) => onAnswer({ type: 'asociacion', mapping: { ...mapping, [p.left]: e.target.value } })}
                >
                  <option value="">— Elegir —</option>
                  {rights.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                {reveal && ok === false && <span className="text-xs text-emerald-700 dark:text-emerald-300 sm:col-span-2">Correcto: {p.right}</span>}
              </div>
            );
          })}
        </div>
      )}
      {result && (
        <div className={cn('mt-3 flex gap-2 rounded-xl p-3 text-sm', result.correct ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-100' : 'bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-100')}>
          {result.correct ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
          <p><strong>{result.correct ? 'Correcto.' : result.credit > 0 ? `Parcial (${Math.round(result.credit * 100)} %).` : 'Incorrecto.'}</strong> {result.feedback}</p>
        </div>
      )}
    </fieldset>
  );
}
