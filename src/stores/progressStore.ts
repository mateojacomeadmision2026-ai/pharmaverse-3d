import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { QuizAttempt, ReviewItem, UserProgress } from '@/types';
import { idbStorage } from '@/lib/persistence/idb';
import { scheduleReview } from '@/engines/quizEngine';
import { todayIso } from '@/lib/format';

export const ACHIEVEMENTS: Record<string, { title: string; description: string }> = {
  'primer-paso': { title: 'Primer paso', description: 'Completa tu primera lección.' },
  'primer-turno': { title: 'Primer turno', description: 'Finaliza un turno en la farmacia virtual.' },
  'turno-excelente': { title: 'Turno excelente', description: 'Obtén ≥ 85 % en un turno.' },
  'examen-perfecto': { title: 'Examen perfecto', description: '100 % en un examen de al menos 5 preguntas.' },
  'clinico': { title: 'Razonamiento clínico', description: 'Completa 3 casos clínicos.' },
  'fundamentos': { title: 'Fundamentos sólidos', description: 'Completa todas las lecciones del nivel 1.' },
  'coleccionista': { title: 'Coleccionista', description: 'Marca 5 principios activos como favoritos.' },
  'xp-1000': { title: '1000 XP', description: 'Acumula 1000 puntos de experiencia.' },
};

export interface ProgressState extends UserProgress {
  addXp: (n: number) => void;
  completeLesson: (id: string, level1Ids: string[]) => void;
  recordQuiz: (a: Omit<QuizAttempt, 'id' | 'at'>, answers: { questionId: string; correct: boolean }[]) => void;
  recordCase: (caseId: string, score: number, total: number) => void;
  recordShift: (r: { id: string; score: number; patients: number; revenue: number; pct: number }) => void;
  toggleFavorite: (drugId: string) => void;
  addGoal: (text: string) => void;
  toggleGoal: (id: string) => void;
  removeGoal: (id: string) => void;
  reset: () => void;
}

export const initialProgress: UserProgress = {
  xp: 0,
  completedLessons: [],
  quizAttempts: [],
  caseResults: [],
  shiftResults: [],
  achievements: [],
  review: {},
  favorites: [],
  goals: [
    { id: 'g1', text: 'Completar el nivel 1 de la universidad', done: false },
    { id: 'g2', text: 'Finalizar un turno con ≥ 80 %', done: false },
  ],
};

function grant(state: UserProgress, id: string): string[] {
  return state.achievements.includes(id) ? state.achievements : [...state.achievements, id];
}

function withXpAchievements(s: UserProgress): Partial<UserProgress> {
  return s.xp >= 1000 ? { achievements: grant(s, 'xp-1000') } : {};
}

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      ...initialProgress,
      addXp: (n) => set((s) => {
        const next = { ...s, xp: s.xp + n };
        return { xp: next.xp, ...withXpAchievements(next) };
      }),
      completeLesson: (id, level1Ids) => set((s) => {
        if (s.completedLessons.includes(id)) return {};
        const completedLessons = [...s.completedLessons, id];
        let achievements = grant(s, 'primer-paso');
        if (level1Ids.every((l) => completedLessons.includes(l))) achievements = achievements.includes('fundamentos') ? achievements : [...achievements, 'fundamentos'];
        const xp = s.xp + 50;
        return { completedLessons, achievements, xp, ...withXpAchievements({ ...s, xp, achievements }) };
      }),
      recordQuiz: (a, answers) => set((s) => {
        const today = todayIso();
        const attempt: QuizAttempt = { ...a, id: `qa-${Date.now()}`, at: new Date().toISOString() };
        const review: Record<string, ReviewItem> = { ...s.review };
        for (const ans of answers) review[ans.questionId] = scheduleReview(review[ans.questionId], ans.questionId, ans.correct ? 4 : 1, today);
        let achievements = s.achievements;
        if (a.total >= 5 && a.score === a.total) achievements = grant(s, 'examen-perfecto');
        const xp = s.xp + a.score * 10;
        return { quizAttempts: [...s.quizAttempts, attempt].slice(-200), review, achievements, xp, ...withXpAchievements({ ...s, xp, achievements }) };
      }),
      recordCase: (caseId, score, total) => set((s) => {
        const caseResults = [...s.caseResults, { caseId, at: new Date().toISOString(), score, total }].slice(-200);
        const distinct = new Set(caseResults.map((c) => c.caseId)).size;
        const achievements = distinct >= 3 ? grant(s, 'clinico') : s.achievements;
        const xp = s.xp + Math.round((score / Math.max(total, 1)) * 80);
        return { caseResults, achievements, xp, ...withXpAchievements({ ...s, xp, achievements }) };
      }),
      recordShift: (r) => set((s) => {
        const shiftResults = [...s.shiftResults, { id: r.id, at: new Date().toISOString(), score: r.score, patients: r.patients, revenue: r.revenue }].slice(-100);
        let achievements = grant(s, 'primer-turno');
        if (r.pct >= 0.85 && !achievements.includes('turno-excelente')) achievements = [...achievements, 'turno-excelente'];
        const goals = s.goals.map((g) => (g.id === 'g2' && r.pct >= 0.8 ? { ...g, done: true } : g));
        const xp = s.xp + Math.round(r.pct * 150);
        return { shiftResults, achievements, goals, xp, ...withXpAchievements({ ...s, xp, achievements }) };
      }),
      toggleFavorite: (drugId) => set((s) => {
        const favorites = s.favorites.includes(drugId) ? s.favorites.filter((f) => f !== drugId) : [...s.favorites, drugId];
        return { favorites, achievements: favorites.length >= 5 ? grant(s, 'coleccionista') : s.achievements };
      }),
      addGoal: (text) => set((s) => ({ goals: [...s.goals, { id: `g-${Date.now()}`, text, done: false }] })),
      toggleGoal: (id) => set((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, done: !g.done } : g)) })),
      removeGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),
      reset: () => set({ ...initialProgress }),
    }),
    { name: 'pv3d-progress', version: 1, storage: createJSONStorage(() => idbStorage), partialize: (s) => {
      const { addXp: _a, completeLesson: _b, recordQuiz: _c, recordCase: _d, recordShift: _e, toggleFavorite: _f, addGoal: _g, toggleGoal: _h, removeGoal: _i, reset: _j, ...data } = s;
      return data;
    } },
  ),
);
