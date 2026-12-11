import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { idbStorage } from '@/lib/persistence/idb';

export interface PvReport {
  id: string;
  createdAt: string;
  patientAlias: string;
  age: number;
  sex: 'F' | 'M' | 'X';
  suspectDrug: string;
  concomitant: string;
  event: string;
  onset: string;
  outcome: 'recuperado' | 'en-recuperacion' | 'no-recuperado' | 'secuelas' | 'desconocido';
  seriousness: 'no-grave' | 'grave';
  naranjoScore?: number;
  naranjoCategory?: string;
  notes: string;
}

export interface SavedFormulation {
  id: string;
  name: string;
  form: string;
  components: { id: string; pct: number }[];
  savedAt: string;
}

export interface LabState {
  pvReports: PvReport[];
  formulations: SavedFormulation[];
  industryDecisions: Record<string, { decision: string; correct: boolean; at: string }>;
  recallAttempts: { at: string; score: number; total: number }[];
  addPvReport: (r: Omit<PvReport, 'id' | 'createdAt'>) => void;
  removePvReport: (id: string) => void;
  saveFormulation: (f: Omit<SavedFormulation, 'id' | 'savedAt'>) => void;
  removeFormulation: (id: string) => void;
  recordIndustryDecision: (batchId: string, decision: string, correct: boolean) => void;
  recordRecall: (score: number, total: number) => void;
  resetIndustry: () => void;
  reset: () => void;
}

const empty = { pvReports: [], formulations: [], industryDecisions: {}, recallAttempts: [] };

export const useLab = create<LabState>()(
  persist(
    (set) => ({
      ...empty,
      addPvReport: (r) => set((s) => ({ pvReports: [{ ...r, id: `pv-${Date.now()}`, createdAt: new Date().toISOString() }, ...s.pvReports] })),
      removePvReport: (id) => set((s) => ({ pvReports: s.pvReports.filter((r) => r.id !== id) })),
      saveFormulation: (f) => set((s) => ({ formulations: [{ ...f, id: `fm-${Date.now()}`, savedAt: new Date().toISOString() }, ...s.formulations] })),
      removeFormulation: (id) => set((s) => ({ formulations: s.formulations.filter((f) => f.id !== id) })),
      recordIndustryDecision: (batchId, decision, correct) => set((s) => ({ industryDecisions: { ...s.industryDecisions, [batchId]: { decision, correct, at: new Date().toISOString() } } })),
      recordRecall: (score, total) => set((s) => ({ recallAttempts: [...s.recallAttempts, { at: new Date().toISOString(), score, total }] })),
      resetIndustry: () => set({ industryDecisions: {}, recallAttempts: [] }),
      reset: () => set(empty),
    }),
    { name: 'pv3d-lab', version: 1, storage: createJSONStorage(() => idbStorage), partialize: (s) => ({ pvReports: s.pvReports, formulations: s.formulations, industryDecisions: s.industryDecisions, recallAttempts: s.recallAttempts }) },
  ),
);
