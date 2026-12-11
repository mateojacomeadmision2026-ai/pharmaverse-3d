import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Theme = 'light' | 'dark' | 'system';

export interface SettingsState {
  theme: Theme;
  reducedMotion: boolean;
  disclaimerAccepted: boolean;
  quality3d: 'alta' | 'equilibrada' | 'ahorro';
  setTheme: (t: Theme) => void;
  setReducedMotion: (v: boolean) => void;
  acceptDisclaimer: () => void;
  setQuality3d: (q: SettingsState['quality3d']) => void;
  reset: () => void;
}

const defaults = { theme: 'system' as Theme, reducedMotion: false, disclaimerAccepted: false, quality3d: 'equilibrada' as const };

/** Preferencias pequeñas → localStorage (lectura síncrona para evitar parpadeo de tema). */
export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      setTheme: (theme) => set({ theme }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      acceptDisclaimer: () => set({ disclaimerAccepted: true }),
      setQuality3d: (quality3d) => set({ quality3d }),
      reset: () => set(defaults),
    }),
    { name: 'pv3d-settings', version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);

export function resolveDark(theme: Theme): boolean {
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}
