/**
 * Exportación / importación / borrado de datos locales. La importación se valida con Zod
 * y el formato está versionado.
 */
import { z } from 'zod';
import { useProgress, initialProgress } from '@/stores/progressStore';
import { usePharmacy } from '@/stores/pharmacyStore';
import { useLab } from '@/stores/labStore';
import { useSettings } from '@/stores/settingsStore';
import { kvClear } from './idb';

export const BACKUP_FORMAT = 'pharmaverse-3d-backup';
export const BACKUP_VERSION = 1;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'Fecha ISO inválida');
const location = z.enum(['estanteria', 'almacen', 'refrigerador', 'cuarentena', 'mostrador']);

const progressSchema = z.object({
  xp: z.number().int().min(0),
  completedLessons: z.array(z.string()),
  quizAttempts: z.array(z.object({ id: z.string(), at: z.string(), moduleId: z.string(), score: z.number(), total: z.number() })),
  caseResults: z.array(z.object({ caseId: z.string(), at: z.string(), score: z.number(), total: z.number() })),
  shiftResults: z.array(z.object({ id: z.string(), at: z.string(), score: z.number(), patients: z.number(), revenue: z.number() })),
  achievements: z.array(z.string()),
  review: z.record(z.string(), z.object({ questionId: z.string(), interval: z.number(), ease: z.number(), due: isoDate, reps: z.number() })),
  favorites: z.array(z.string()),
  goals: z.array(z.object({ id: z.string(), text: z.string().max(300), done: z.boolean() })),
});

const pharmacySchema = z.object({
  simDate: isoDate,
  batches: z.array(z.object({ id: z.string(), productId: z.string(), lot: z.string(), expiry: isoDate, quantity: z.number().int().min(0), location, receivedAt: isoDate, quarantined: z.boolean().optional() })),
  movements: z.array(z.object({ id: z.string(), at: z.string(), type: z.enum(['recepcion', 'dispensacion', 'venta', 'traslado', 'cuarentena', 'ajuste']), productId: z.string(), batchId: z.string(), quantity: z.number(), from: location.optional(), to: location.optional(), note: z.string().optional() })),
  cash: z.array(z.object({ id: z.string(), at: z.string(), productId: z.string(), quantity: z.number(), revenue: z.number(), cost: z.number(), source: z.enum(['turno', 'venta-libre']) })),
});

const labSchema = z.object({
  pvReports: z.array(z.object({
    id: z.string(), createdAt: z.string(), patientAlias: z.string().max(80), age: z.number(), sex: z.enum(['F', 'M', 'X']), suspectDrug: z.string(), concomitant: z.string(), event: z.string(), onset: z.string(),
    outcome: z.enum(['recuperado', 'en-recuperacion', 'no-recuperado', 'secuelas', 'desconocido']), seriousness: z.enum(['no-grave', 'grave']), naranjoScore: z.number().optional(), naranjoCategory: z.string().optional(), notes: z.string(),
  })),
  formulations: z.array(z.object({ id: z.string(), name: z.string(), form: z.string(), components: z.array(z.object({ id: z.string(), pct: z.number() })), savedAt: z.string() })),
  industryDecisions: z.record(z.string(), z.object({ decision: z.string(), correct: z.boolean(), at: z.string() })),
  recallAttempts: z.array(z.object({ at: z.string(), score: z.number(), total: z.number() })),
});

const settingsSchema = z.object({ theme: z.enum(['light', 'dark', 'system']), reducedMotion: z.boolean(), quality3d: z.enum(['alta', 'equilibrada', 'ahorro']) });

export const backupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.string(),
  data: z.object({ settings: settingsSchema.optional(), progress: progressSchema, pharmacy: pharmacySchema, lab: labSchema }),
});

export type Backup = z.infer<typeof backupSchema>;

export function createBackup(): Backup {
  const p = useProgress.getState();
  const ph = usePharmacy.getState();
  const l = useLab.getState();
  const st = useSettings.getState();
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      settings: { theme: st.theme, reducedMotion: st.reducedMotion, quality3d: st.quality3d },
      progress: { xp: p.xp, completedLessons: p.completedLessons, quizAttempts: p.quizAttempts, caseResults: p.caseResults, shiftResults: p.shiftResults, achievements: p.achievements, review: p.review, favorites: p.favorites, goals: p.goals },
      pharmacy: { simDate: ph.simDate, batches: ph.batches, movements: ph.movements, cash: ph.cash },
      lab: { pvReports: l.pvReports, formulations: l.formulations, industryDecisions: l.industryDecisions, recallAttempts: l.recallAttempts },
    },
  };
}

export function downloadBackup() {
  const blob = new Blob([JSON.stringify(createBackup(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pharmaverse3d-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type ImportResult = { ok: true } | { ok: false; errors: string[] };

export function parseBackup(text: string): { ok: true; backup: Backup } | { ok: false; errors: string[] } {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['El archivo no es un JSON válido.'] };
  }
  const r = backupSchema.safeParse(json);
  if (!r.success) return { ok: false, errors: r.error.issues.slice(0, 8).map((i) => `${i.path.join('.') || 'raíz'}: ${i.message}`) };
  return { ok: true, backup: r.data };
}

export function applyBackup(b: Backup) {
  useProgress.setState({ ...b.data.progress });
  usePharmacy.setState({ ...b.data.pharmacy, shift: null, initialized: true });
  useLab.setState({ ...b.data.lab });
  if (b.data.settings) useSettings.setState({ ...b.data.settings });
}

export function importBackupText(text: string): ImportResult {
  const r = parseBackup(text);
  if (!r.ok) return r;
  applyBackup(r.backup);
  return { ok: true };
}

/** Elimina TODOS los datos locales de la aplicación. */
export async function wipeAllData() {
  await kvClear();
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith('pv3d-')) localStorage.removeItem(k);
  } catch {
    /* noop */
  }
  useProgress.setState({ ...initialProgress });
  usePharmacy.getState().resetPharmacy();
  useLab.getState().reset();
  useSettings.getState().reset();
}
