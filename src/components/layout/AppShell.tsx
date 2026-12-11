import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Search, Moon, Sun, MonitorSmartphone, MessageCircleQuestion, LayoutGrid, Pill } from 'lucide-react';
import { NAV_ITEMS, NAV_GROUPS, MOBILE_PRIMARY } from '@/app/navigation';
import { useSettings } from '@/stores/settingsStore';
import { useProgress } from '@/stores/progressStore';
import { levelFromXp } from '@/engines/quizEngine';
import { cn } from '@/lib/cn';
import { DisclaimerModal } from './DisclaimerModal';
import { Modal } from '@/components/ui';

// Se cargan bajo demanda: contienen el índice de búsqueda y la base del tutor.
const CommandPalette = lazy(() => import('./CommandPalette').then((m) => ({ default: m.CommandPalette })));
const TutorPanel = lazy(() => import('./TutorPanel').then((m) => ({ default: m.TutorPanel })));

function ThemeToggle() {
  const theme = useSettings((s) => s.theme);
  const setTheme = useSettings((s) => s.setTheme);
  const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
  const Icon = theme === 'light' ? Sun : theme === 'dark' ? Moon : MonitorSmartphone;
  const label = { light: 'claro', dark: 'oscuro', system: 'del sistema' }[theme];
  return (
    <button type="button" onClick={() => setTheme(next)} className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10" aria-label={`Tema ${label}. Cambiar tema`} title={`Tema ${label}`}>
      <Icon className="h-5 w-5" />
    </button>
  );
}

function Sidebar() {
  const xp = useProgress((s) => s.xp);
  const lvl = levelFromXp(xp);
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-ink-900/80 lg:flex" aria-label="Navegación principal">
      <NavLink to="/" className="flex items-center gap-2.5 px-5 pb-3 pt-5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 via-pharma-500 to-sim-500 text-white shadow-soft"><Pill className="h-5 w-5" /></span>
        <span>
          <span className="block text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white">PharmaVerse 3D</span>
          <span className="block text-[11px] text-slate-500 dark:text-slate-400">Simulador educativo</span>
        </span>
      </NavLink>
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((g) => (
          <div key={g} className="mt-3">
            <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">{g}</p>
            <ul>
              {NAV_ITEMS.filter((n) => n.group === g).map((n) => (
                <li key={n.path}>
                  <NavLink
                    to={n.path}
                    end={n.path === '/'}
                    className={({ isActive }) => cn('flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-sm transition-colors',
                      isActive ? 'bg-brand-50 font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-200' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white')}
                  >
                    <n.icon className="h-4 w-4 shrink-0" aria-hidden />
                    <span className="truncate">{n.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <NavLink to="/perfil" className="m-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200/70 dark:bg-white/5 dark:ring-white/10">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400"><span>Nivel {lvl.level}</span><span className="tabular-nums">{xp} XP</span></div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-pharma-500" style={{ width: `${lvl.progress * 100}%` }} /></div>
      </NavLink>
    </aside>
  );
}

function MobileNav({ onMore }: { onMore: () => void }) {
  return (
    <nav aria-label="Navegación inferior" className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/70 bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-ink-900/90 lg:hidden safe-bottom">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {MOBILE_PRIMARY.map((p) => {
          const n = NAV_ITEMS.find((x) => x.path === p)!;
          const short = { '/': 'Inicio', '/farmacia': 'Farmacia', '/atlas': 'Atlas', '/universidad': 'Universidad' }[p] ?? n.label;
          return (
            <li key={p}>
              <NavLink to={p} end={p === '/'} className={({ isActive }) => cn('flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px]', isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-500 dark:text-slate-400')}>
                <n.icon className="h-5 w-5" aria-hidden />
                {short}
              </NavLink>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={onMore} className="flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-[11px] text-slate-500 dark:text-slate-400" aria-haspopup="dialog">
            <LayoutGrid className="h-5 w-5" aria-hidden />
            Más
          </button>
        </li>
      </ul>
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMoreOpen(false);
    window.scrollTo?.({ top: 0 });
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen((v) => !v); }
      else if (e.key === '/' && !typing) { e.preventDefault(); setPaletteOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const current = NAV_ITEMS.find((n) => n.path !== '/' && location.pathname.startsWith(n.path)) ?? NAV_ITEMS[0]!;

  return (
    <div className="min-h-dvh bg-[#f5f7fb] text-slate-800 dark:bg-ink-950 dark:text-slate-200">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift dark:focus:bg-ink-800">Saltar al contenido</a>
      <Sidebar />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-[#f5f7fb]/80 backdrop-blur-xl dark:border-white/10 dark:bg-ink-950/80">
          <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6">
            <NavLink to="/" className="mr-1 grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-500 via-pharma-500 to-sim-500 text-white lg:hidden" aria-label="PharmaVerse 3D — Inicio"><Pill className="h-4 w-4" /></NavLink>
            <p className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700 dark:text-slate-200">{current.label}</p>
            <button type="button" onClick={() => setPaletteOpen(true)} className="flex items-center gap-2 rounded-xl bg-white px-3 py-1.5 text-sm text-slate-500 ring-1 ring-slate-200 hover:ring-slate-300 dark:bg-ink-800 dark:text-slate-400 dark:ring-white/10" aria-label="Buscar (Ctrl+K)">
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Buscar</span>
              <kbd className="kbd hidden sm:inline">⌘K</kbd>
            </button>
            <button type="button" onClick={() => setTutorOpen(true)} className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10" aria-label="Abrir el asistente de estudio" title="Asistente de estudio"><MessageCircleQuestion className="h-5 w-5" /></button>
            <ThemeToggle />
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-7xl px-4 pb-28 pt-6 outline-none sm:px-6 lg:pb-12">
          {children}
          <footer className="mt-14 border-t border-slate-200/70 pt-5 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
            PharmaVerse 3D es un simulador educativo. No es un dispositivo médico ni sustituye el criterio de profesionales de la salud. Todos los pacientes, recetas, precios y lotes son ficticios.
          </footer>
        </main>
      </div>
      <MobileNav onMore={() => setMoreOpen(true)} />
      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="Todas las secciones" wide>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {NAV_ITEMS.map((n) => (
            <NavLink key={n.path} to={n.path} end={n.path === '/'} className={({ isActive }) => cn('flex items-center gap-2 rounded-xl p-2.5 text-sm ring-1', isActive ? 'bg-brand-50 ring-brand-200 text-brand-800 dark:bg-brand-500/15 dark:ring-brand-400/30 dark:text-brand-100' : 'ring-slate-200 dark:ring-white/10')}>
              <n.icon className="h-4 w-4 shrink-0" aria-hidden />
              <span className="min-w-0 truncate">{n.label}</span>
            </NavLink>
          ))}
        </div>
      </Modal>
      <Suspense fallback={null}>
        {paletteOpen && <CommandPalette open onClose={() => setPaletteOpen(false)} />}
        {tutorOpen && <TutorPanel open onClose={() => setTutorOpen(false)} />}
      </Suspense>
      <DisclaimerModal />
    </div>
  );
}
