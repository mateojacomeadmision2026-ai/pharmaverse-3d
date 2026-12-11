import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Send, BookMarked } from 'lucide-react';
import { tutorReply, type TutorReply } from '@/engines/tutorEngine';
import { useProgress } from '@/stores/progressStore';
import { gradeQuestion } from '@/engines/quizEngine';
import { cn } from '@/lib/cn';

interface Msg { from: 'user' | 'tutor'; text: string; reply?: TutorReply }

const SUGGESTIONS = ['¿Qué es la semivida?', 'Mecanismo del omeprazol', 'warfarina e ibuprofeno', '¿Qué debería estudiar ahora?', 'Dame un ejercicio', '¿Cómo uso el simulador PK?'];

function Exercise({ reply }: { reply: TutorReply }) {
  const [picked, setPicked] = useState<number | null>(null);
  const q = reply.question!;
  if (q.type !== 'opcion-multiple' && q.type !== 'verdadero-falso') return null;
  const opts = q.type === 'verdadero-falso' ? ['Verdadero', 'Falso'] : q.options ?? [];
  const res = picked !== null ? gradeQuestion(q, { type: q.type, index: picked }) : null;
  return (
    <div className="mt-2 space-y-1.5">
      <p className="font-medium">{q.prompt}</p>
      {opts.map((o, i) => (
        <button key={i} type="button" disabled={picked !== null} onClick={() => setPicked(i)} className={cn('block w-full rounded-lg px-2.5 py-1.5 text-left text-xs ring-1', picked === null ? 'ring-slate-200 hover:bg-slate-50 dark:ring-white/10 dark:hover:bg-white/5' : i === q.answerIndex ? 'bg-emerald-50 ring-emerald-300 dark:bg-emerald-500/10' : i === picked ? 'bg-rose-50 ring-rose-300 dark:bg-rose-500/10' : 'ring-slate-200 dark:ring-white/10')}>{o}</button>
      ))}
      {res && <p className={cn('text-xs', res.correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300')}>{res.correct ? 'Correcto. ' : 'No es correcto. '}{res.feedback}</p>}
    </div>
  );
}

/**
 * Asistente de estudio basado en reglas locales (no es inteligencia artificial y no da consejos clínicos).
 */
export function TutorPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const completed = useProgress((s) => s.completedLessons);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'tutor', text: 'Hola. Soy el asistente de estudio de PharmaVerse: funciono con reglas y con el contenido de esta app (atlas, glosario, lecciones). No respondo dudas sobre tratamientos personales. ¿Qué quieres repasar?' }]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView?.({ block: 'end' }); }, [msgs]);
  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const reply = tutorReply(t, { completedLessons: completed, seed: msgs.length });
    setMsgs((m) => [...m, { from: 'user', text: t }, { from: 'tutor', text: reply.text, reply }]);
    setInput('');
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/30 backdrop-blur-[2px]" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside role="dialog" aria-modal="true" aria-label="Asistente de estudio" className="flex h-full w-full max-w-md flex-col bg-white shadow-lift dark:bg-ink-900">
        <div className="flex items-center justify-between border-b border-slate-200/70 px-4 py-3 dark:border-white/10">
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">Asistente de estudio</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Basado en reglas locales · sin conexión · sin consejos clínicos</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-white/10" aria-label="Cerrar asistente"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={cn('max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm', m.from === 'user' ? 'ml-auto bg-brand-600 text-white' : 'bg-slate-100 text-slate-800 dark:bg-white/5 dark:text-slate-100')}>
              <p className="whitespace-pre-line">{m.text}</p>
              {m.reply?.question && <Exercise reply={m.reply} />}
              {!!m.reply?.links.length && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {m.reply.links.map((l) => (
                    <Link key={l.route + l.label} to={l.route} onClick={onClose} className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50 dark:bg-ink-800 dark:text-brand-200 dark:ring-brand-400/30">
                      <BookMarked className="h-3 w-3" aria-hidden />{l.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <div className="border-t border-slate-200/70 p-3 dark:border-white/10 safe-bottom">
          <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
            {SUGGESTIONS.map((s) => <button key={s} type="button" onClick={() => ask(s)} className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300">{s}</button>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex gap-2">
            <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} className="input" placeholder="Escribe un concepto o un principio activo…" aria-label="Pregunta para el asistente" maxLength={300} />
            <button type="submit" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-white hover:bg-brand-700" aria-label="Enviar"><Send className="h-4 w-4" /></button>
          </form>
        </div>
      </aside>
    </div>
  );
}
