import { useEffect } from 'react';
import { useSettings, resolveDark } from '@/stores/settingsStore';

/** Aplica tema (clase `dark`) y movimiento reducido (clase `reduce-motion`) al documento. */
export function usePreferencesEffect() {
  const theme = useSettings((s) => s.theme);
  const reducedMotion = useSettings((s) => s.reducedMotion);
  useEffect(() => {
    const apply = () => {
      const dark = resolveDark(theme);
      document.documentElement.classList.toggle('dark', dark);
    };
    apply();
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, [theme]);
  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reducedMotion);
  }, [reducedMotion]);
}

/** true si el usuario pidió reducir movimiento (sistema o ajuste de la app). */
export function useReducedMotion(): boolean {
  const pref = useSettings((s) => s.reducedMotion);
  const sys = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return pref || !!sys;
}
