import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Pill, BookOpen, Lightbulb, ClipboardList, LayoutGrid, CornerDownLeft } from 'lucide-react';
import { search, type SearchKind } from '@/engines/searchEngine';
import { cn } from '@/lib/cn';

const KIND_META: Record<SearchKind, { label: string; Icon: typeof Pill }> = {
  medicamento: { label: 'Medicamento', Icon: Pill },
  leccion: { label: 'Lección', Icon: BookOpen },
  concepto: { label: 'Concepto', Icon: Lightbulb },
  caso: { label: 'Caso', Icon: ClipboardList },
  seccion: { label: 'Sección', Icon: LayoutGrid },
};

/** Búsqueda global (Ctrl/Cmd+K o «/»), navegable por teclado. */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const results = useMemo(() => (q.trim() ? search(q, 14) : search('', 0)), [q]);
  const shown = q.trim() ? results : [];

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const go = (route: string) => { onClose(); navigate(route); };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 p-3 pt-[10vh] backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label="Búsqueda global" className="card w-full max-w-xl overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-200/70 px-4 dark:border-white/10">
          <Search className="h-5 w-5 text-slate-400" aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, shown.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              if (e.key === 'Enter' && shown[active]) go(shown[active]!.route);
            }}
            placeholder="Busca medicamentos, lecciones, conceptos, casos…"
            className="h-14 w-full bg-transparent text-base outline-none placeholder:text-slate-400"
            role="combobox"
            aria-expanded={shown.length > 0}
            aria-controls="palette-results"
            aria-activedescendant={shown[active] ? `pr-${active}` : undefined}
            aria-label="Término de búsqueda"
          />
          <kbd className="kbd">Esc</kbd>
        </div>
        <ul id="palette-results" role="listbox" className="max-h-[55vh] overflow-y-auto p-2">
          {!q.trim() && <li className="px-3 py-6 text-center text-sm text-slate-500 dark:text-slate-400">Escribe al menos una palabra. La búsqueda ignora tildes y tolera errores menores de escritura.</li>}
          {q.trim() && !shown.length && <li className="px-3 py-6 text-center text-sm text-slate-500 dark:text-slate-400">Sin resultados para «{q}».</li>}
          {shown.map((r, i) => {
            const { Icon, label } = KIND_META[r.kind];
            return (
              <li key={`${r.kind}-${r.id}`} id={`pr-${i}`} role="option" aria-selected={i === active}>
                <button type="button" onMouseEnter={() => setActive(i)} onClick={() => go(r.route)} className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left', i === active ? 'bg-brand-50 dark:bg-brand-500/15' : '')}>
                  <Icon className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-900 dark:text-white">{r.title}</span>
                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{r.subtitle}</span>
                  </span>
                  <span className="text-[11px] text-slate-400">{label}</span>
                  {i === active && <CornerDownLeft className="h-3.5 w-3.5 text-slate-400" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
