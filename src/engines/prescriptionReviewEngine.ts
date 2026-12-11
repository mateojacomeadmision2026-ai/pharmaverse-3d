/**
 * prescriptionReviewEngine — Detección educativa de problemas en recetas ficticias.
 * Nunca completa campos, nunca propone dosis y nunca sustituye medicamentos: solo señala
 * situaciones que requieren aclaración o intervención profesional.
 */
import type { PharmacyProduct, Prescription, PrescriptionIssue, PrescriptionIssueKind, VirtualPatient } from '@/types';
import { ALLERGY_GROUPS } from '@/data/pharmacy/catalog';
import { MONOGRAPH_MAP } from '@/data/drugs/monographs';
import { checkPair } from './interactionEngine';
import { daysBetween } from '@/lib/format';

/** Regla FICTICIA del simulador (no representa normativa real). */
export const RX_VALIDITY_DAYS = 30;

/** Grupos terapéuticos para detectar duplicidades (por familia). */
const DUPLICITY_GROUPS: Record<string, string[]> = {
  'bloqueo del sistema renina-angiotensina': ['ieca', 'ara2'],
  AINE: ['aine'],
  ISRS: ['isrs'],
  estatinas: ['estatinas'],
  IBP: ['ibp'],
  benzodiacepinas: ['benzodiacepinas'],
  opioides: ['opioides'],
  betabloqueantes: ['betabloqueantes'],
  heparinas: ['heparinas'],
  'antihistamínicos H1': ['antih1-2g'],
};

export const ISSUE_LABELS: Record<PrescriptionIssueKind, string> = {
  'campo-incompleto': 'Información incompleta',
  alergia: 'Alergia documentada',
  duplicidad: 'Duplicidad terapéutica',
  'presentacion-incorrecta': 'Presentación incorrecta o inexistente',
  interaccion: 'Interacción relevante',
  caducada: 'Receta fuera de plazo',
  aclaracion: 'Necesita aclaración profesional',
  conservacion: 'Conservación especial',
};

export type RxDecision = 'dispensar' | 'dispensar-con-orientacion' | 'contactar-prescriptor' | 'no-dispensar';

export const DECISION_LABELS: Record<RxDecision, string> = {
  dispensar: 'Dispensar',
  'dispensar-con-orientacion': 'Dispensar con orientación',
  'contactar-prescriptor': 'Contactar al prescriptor antes de dispensar',
  'no-dispensar': 'No dispensar / solicitar nueva receta',
};

const AMBIGUOUS = /(seg[uú]n indicaci[oó]n|como siempre|lo de siempre|como antes|\bs\/i\b|a criterio)/i;

function norm(s?: string) {
  return (s ?? '').toLowerCase().replace(/\s+/g, '').replace(',', '.');
}

export function findMatchingProducts(drugId: string, strength: string | undefined, form: string | undefined, catalog: PharmacyProduct[]): PharmacyProduct[] {
  return catalog.filter((p) => p.drugId === drugId && norm(p.strength) === norm(strength) && (!form || norm(p.form).startsWith(norm(form).slice(0, 8))));
}

export interface ReviewOutput {
  issues: PrescriptionIssue[];
  acceptableDecisions: RxDecision[];
  /** Producto(s) del catálogo que corresponden a cada ítem (vacío si no hay coincidencia). */
  matches: PharmacyProduct[][];
}

export function reviewPrescription(rx: Prescription, patient: VirtualPatient, catalog: PharmacyProduct[], today: string): ReviewOutput {
  const issues: PrescriptionIssue[] = [];
  const push = (i: PrescriptionIssue) => issues.push(i);
  let invalid = false;

  // 1. Encabezado
  if (!rx.date) { push({ kind: 'campo-incompleto', severity: 'critico', message: 'La receta no tiene fecha.' }); invalid = true; }
  if (!rx.prescriber?.trim()) { push({ kind: 'campo-incompleto', severity: 'critico', message: 'Falta el nombre del prescriptor.' }); invalid = true; }
  if (!rx.prescriberLicense?.trim()) { push({ kind: 'campo-incompleto', severity: 'critico', message: 'Falta el número de registro profesional del prescriptor.' }); invalid = true; }
  if (rx.date) {
    const age = daysBetween(rx.date, today);
    if (age > RX_VALIDITY_DAYS) { push({ kind: 'caducada', severity: 'critico', message: `La receta tiene ${age} días; supera el plazo del simulador (${RX_VALIDITY_DAYS} días, regla ficticia).` }); invalid = true; }
    if (age < 0) push({ kind: 'aclaracion', severity: 'critico', message: 'La fecha de la receta es posterior a la fecha actual.' });
  }
  if (!rx.items.length) push({ kind: 'campo-incompleto', severity: 'critico', message: 'La receta no contiene medicamentos.' });

  const matches: PharmacyProduct[][] = [];
  rx.items.forEach((it, idx) => {
    const drug = MONOGRAPH_MAP.get(it.drugId);
    // 2. Campos del ítem
    const missing: string[] = [];
    if (!it.strength) missing.push('concentración');
    if (!it.form) missing.push('forma farmacéutica');
    if (!it.instructions) missing.push('instrucciones');
    if (!it.quantity) missing.push('cantidad');
    if (missing.length) push({ kind: 'campo-incompleto', severity: 'critico', itemIndex: idx, message: `${it.medication}: falta ${missing.join(', ')}.` });
    if (it.instructions && AMBIGUOUS.test(it.instructions)) push({ kind: 'aclaracion', severity: 'critico', itemIndex: idx, message: `${it.medication}: instrucciones ambiguas (“${it.instructions}”). No se completan por cuenta propia.` });

    // 3. Presentación
    const m = findMatchingProducts(it.drugId, it.strength, it.form, catalog);
    matches.push(m);
    if (it.strength && it.form && m.length === 0) push({ kind: 'presentacion-incorrecta', severity: 'critico', itemIndex: idx, message: `${it.medication} ${it.strength} (${it.form}) no existe en el catálogo: no se improvisa una equivalencia.` });
    const solid = /c[aá]psula|comprimido|tableta/i.test(it.form ?? '');
    if (solid && it.instructions && /\bml\b/i.test(it.instructions)) push({ kind: 'presentacion-incorrecta', severity: 'critico', itemIndex: idx, message: `${it.medication}: la forma (${it.form}) es incoherente con instrucciones expresadas en mL.` });

    // 4. Alergias
    for (const allergy of patient.allergies) {
      const group = ALLERGY_GROUPS[allergy];
      if (group?.includes(it.drugId)) push({ kind: 'alergia', severity: 'critico', itemIndex: idx, message: `${it.medication}: el paciente tiene alergia documentada a ${allergy}.` });
    }

    // 5. Duplicidades (con medicación actual y dentro de la receta)
    if (drug) {
      const others = [
        ...patient.currentMedications.map((id) => ({ id, src: 'medicación actual' })),
        ...rx.items.filter((_, j) => j !== idx).map((x) => ({ id: x.drugId, src: 'la misma receta' })),
      ];
      for (const o of others) {
        if (o.id === it.drugId) {
          if (o.src === 'la misma receta') push({ kind: 'duplicidad', severity: 'critico', itemIndex: idx, message: `${it.medication} aparece dos veces en la receta.` });
          continue; // misma molécula que la medicación actual = renovación
        }
        const od = MONOGRAPH_MAP.get(o.id);
        if (!od) continue;
        for (const [label, fams] of Object.entries(DUPLICITY_GROUPS)) {
          if (fams.includes(drug.familyId) && fams.includes(od.familyId)) {
            push({ kind: 'duplicidad', severity: 'critico', itemIndex: idx, message: `${it.medication} y ${od.dci} (${o.src}) pertenecen al grupo “${label}”.` });
          }
        }
      }
    }

    // 6. Interacciones con la base curada
    const partners = [...patient.currentMedications, ...rx.items.slice(idx + 1).map((x) => x.drugId)];
    for (const other of partners) {
      if (other === it.drugId) continue;
      const r = checkPair(it.drugId, other);
      if (r.status === 'documentada' && r.interaction) {
        const sev = r.interaction.relevance === 'alta' ? 'critico' : r.interaction.relevance === 'moderada' ? 'precaucion' : 'info';
        const od = MONOGRAPH_MAP.get(other);
        push({ kind: 'interaccion', severity: sev, itemIndex: idx, message: `${it.medication} + ${od?.dci ?? other}: ${r.interaction.summary} (relevancia ${r.interaction.relevance}).` });
      }
    }

    // 7. Conservación
    if (m.some((p) => p.storage === 'refrigeracion')) push({ kind: 'conservacion', severity: 'info', itemIndex: idx, message: `${it.medication}: producto de cadena de frío (2–8 °C). Verificar lote refrigerado y orientar sobre conservación.` });
  });

  // Decisión esperada
  let acceptable: RxDecision[];
  if (invalid) acceptable = ['no-dispensar'];
  else if (issues.some((i) => i.severity === 'critico')) acceptable = ['contactar-prescriptor'];
  else if (issues.some((i) => i.severity === 'precaucion')) acceptable = ['dispensar-con-orientacion', 'contactar-prescriptor'];
  else if (issues.length) acceptable = ['dispensar-con-orientacion', 'dispensar'];
  else acceptable = ['dispensar', 'dispensar-con-orientacion'];

  return { issues, acceptableDecisions: acceptable, matches };
}

export interface ReviewGrade {
  detected: PrescriptionIssueKind[];
  missed: PrescriptionIssueKind[];
  falsePositives: PrescriptionIssueKind[];
  decisionCorrect: boolean;
  score: number;
  maxScore: number;
}

/** Califica la revisión del usuario: tipos de problema marcados + decisión. */
export function gradeReview(expected: ReviewOutput, marked: PrescriptionIssueKind[], decision: RxDecision): ReviewGrade {
  const expectedKinds = [...new Set(expected.issues.map((i) => i.kind))];
  const set = new Set(marked);
  const detected = expectedKinds.filter((k) => set.has(k));
  const missed = expectedKinds.filter((k) => !set.has(k));
  const falsePositives = [...set].filter((k) => !expectedKinds.includes(k));
  const decisionCorrect = expected.acceptableDecisions.includes(decision);
  const maxScore = expectedKinds.length * 10 + 20;
  const score = Math.max(0, detected.length * 10 - falsePositives.length * 5 + (decisionCorrect ? 20 : 0));
  return { detected, missed, falsePositives, decisionCorrect, score, maxScore };
}
