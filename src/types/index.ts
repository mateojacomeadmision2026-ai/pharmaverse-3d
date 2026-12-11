/**
 * Tipos de dominio de PHARMAVERSE 3D.
 * Todo el contenido es educativo. Los pacientes, recetas, productos y precios son ficticios.
 */

/** Estado de verificación editorial de un dato o monografía. */
export type VerificationStatus = 'verificado' | 'pendiente' | 'calculado' | 'ficticio';

export type Jurisdiction = 'internacional' | 'EE. UU.' | 'UE' | 'Ecuador' | 'no aplica';

export interface Reference {
  id: string;
  title: string;
  publisher: string;
  url?: string;
  kind: 'regulatoria' | 'base-de-datos' | 'libro' | 'articulo' | 'guia' | 'software';
  jurisdiction: Jurisdiction;
  /** Fecha de consulta o revisión (ISO). */
  accessed?: string;
  note?: string;
}

export interface DrugFamily {
  id: string;
  name: string;
  description: string;
}

export type DrugCategory =
  | 'analgesicos'
  | 'antiinflamatorios'
  | 'antimicrobianos'
  | 'antihipertensivos'
  | 'antidiabeticos'
  | 'antihistaminicos'
  | 'gastrointestinales'
  | 'cardiovasculares'
  | 'respiratorios'
  | 'sistema-nervioso'
  | 'anestesicos'
  | 'anticoagulantes'
  | 'corticoesteroides'
  | 'endocrino';

export interface Receptor {
  id: string;
  name: string;
  type: 'GPCR' | 'canal-ionico' | 'enzima' | 'transportador' | 'receptor-nuclear' | 'receptor-enzimatico' | 'diana-bacteriana' | 'otro';
  description: string;
}

/** Monografía educativa de un principio activo. Campos ausentes = no documentado en esta versión. */
export interface DrugMonograph {
  id: string;
  /** Denominación común internacional (en español). */
  dci: string;
  /** DCI en inglés (útil para buscar en DailyMed/PubChem). */
  inn: string;
  category: DrugCategory;
  familyId: string;
  atc?: string[];
  /** Indicaciones (generales, educativas). La jurisdicción debe consultarse en la ficha técnica oficial. */
  indications: string[];
  mechanism: string;
  targets: string[];
  dosageForms: string[];
  routes: string[];
  pkSummary: {
    absorption?: string;
    distribution?: string;
    metabolism?: string;
    elimination?: string;
    halfLife?: string;
  };
  pdSummary: string;
  adverseEffects: string[];
  contraindications: string[];
  precautions: string[];
  interactionsNote?: string;
  moleculeId?: string;
  referenceIds: string[];
  reviewedAt: string;
  verification: VerificationStatus;
  keywords?: string[];
}

export type Drug = Pick<DrugMonograph, 'id' | 'dci' | 'inn' | 'category' | 'familyId'>;

// ───────────────────────── Moléculas ─────────────────────────
export interface MolAtom {
  el: string;
  x: number;
  y: number;
  z: number;
  arom?: boolean;
  charge?: number;
}
export interface MolBond {
  a: number;
  b: number;
  order: number;
  arom?: boolean;
}
export interface FunctionalGroupHit {
  key: string;
  atoms: number[];
}
export interface MolecularStructure {
  id: string;
  smiles: string;
  formula: string;
  molecularWeight: number;
  monoisotopicMass: number;
  computed: {
    cLogP: number;
    tpsa: number;
    hbondAcceptors: number;
    hbondDonors: number;
    rotatableBonds: number;
    stereoCenters: number;
  };
  cip: { atom: number; label: 'R' | 'S' }[];
  functionalGroups: FunctionalGroupHit[];
  atoms: MolAtom[];
  bonds: MolBond[];
}

// ───────────────────────── Farmacocinética ─────────────────────────
export interface PharmacokineticParameters {
  /** Cantidad administrada (mg). */
  dose: number;
  /** Volumen aparente de distribución (L). */
  vd: number;
  /** Aclaramiento (L/h). */
  cl: number;
  /** Biodisponibilidad (fracción 0–1). Solo vía oral. */
  f?: number;
  /** Constante de absorción de primer orden (1/h). Solo vía oral. */
  ka?: number;
  route: 'iv-bolo' | 'oral';
}

export interface ConcentrationPoint {
  t: number;
  c: number;
}

export interface SimulationResult {
  points: ConcentrationPoint[];
  ke: number;
  halfLife: number;
  cmax: number;
  tmax: number;
  /** AUC 0→∞ analítica (mg·h/L). */
  aucInf: number;
  /** AUC 0→tfinal por trapecios (mg·h/L). */
  aucTrapezoid: number;
  warnings: string[];
}

export interface PharmacodynamicParameters {
  e0: number;
  emax: number;
  ec50: number;
  hill: number;
}

// ───────────────────────── Farmacia virtual ─────────────────────────
export type StorageCondition = 'ambiente' | 'refrigeracion' | 'proteger-luz' | 'controlado';

export interface PharmacyProduct {
  id: string;
  /** Nombre de fantasía ficticio. */
  name: string;
  drugId: string;
  strength: string;
  form: string;
  route: string;
  packSize: number;
  storage: StorageCondition;
  /** Costo de adquisición ficticio por unidad de venta (USD ficticios). */
  cost: number;
  /** Precio de venta ficticio. */
  price: number;
  requiresPrescription: boolean;
}

export type StockLocation = 'estanteria' | 'almacen' | 'refrigerador' | 'cuarentena' | 'mostrador';

export interface StockBatch {
  id: string;
  productId: string;
  lot: string;
  /** Fecha de caducidad ISO (yyyy-mm-dd). */
  expiry: string;
  quantity: number;
  location: StockLocation;
  receivedAt: string;
  quarantined?: boolean;
}

export type MovementType = 'recepcion' | 'dispensacion' | 'venta' | 'traslado' | 'cuarentena' | 'ajuste';

export interface InventoryMovement {
  id: string;
  at: string;
  type: MovementType;
  productId: string;
  batchId: string;
  quantity: number;
  from?: StockLocation;
  to?: StockLocation;
  note?: string;
}

export interface VirtualPatient {
  id: string;
  name: string;
  age: number;
  sex: 'F' | 'M';
  weightKg?: number;
  allergies: string[];
  conditions: string[];
  currentMedications: string[];
  notes?: string;
}

export interface PrescriptionItem {
  productId?: string;
  drugId: string;
  /** Texto tal como aparece en la receta ficticia. */
  medication: string;
  strength?: string;
  form?: string;
  route?: string;
  instructions?: string;
  quantity?: number;
}

export interface Prescription {
  id: string;
  date: string;
  patientId: string;
  prescriber: string;
  prescriberLicense?: string;
  items: PrescriptionItem[];
  observations?: string;
}

export type PrescriptionIssueKind =
  | 'campo-incompleto'
  | 'alergia'
  | 'duplicidad'
  | 'presentacion-incorrecta'
  | 'interaccion'
  | 'caducada'
  | 'aclaracion'
  | 'conservacion';

export interface PrescriptionIssue {
  kind: PrescriptionIssueKind;
  severity: 'info' | 'precaucion' | 'critico';
  itemIndex?: number;
  message: string;
}

// ───────────────────────── Interacciones ─────────────────────────
export interface DrugInteraction {
  id: string;
  drugs: [string, string];
  mechanism: 'farmacocinetico' | 'farmacodinamico' | 'mixto';
  summary: string;
  explanation: string;
  relevance: 'alta' | 'moderada' | 'baja';
  context: string[];
  referenceIds: string[];
  reviewedAt: string;
  verification: VerificationStatus;
}

// ───────────────────────── Casos clínicos ─────────────────────────
export interface CaseOption {
  id: string;
  text: string;
  correct: boolean;
  feedback: string;
}
export interface CaseQuestion {
  id: string;
  prompt: string;
  multiple?: boolean;
  options: CaseOption[];
}
export interface CaseInfoRequest {
  id: string;
  label: string;
  result: string;
  relevant: boolean;
}
export interface ClinicalCase {
  id: string;
  title: string;
  level: 1 | 2 | 3 | 4;
  specialty: string;
  objective: string;
  patient: VirtualPatient;
  history: string;
  medications: { name: string; drugId?: string; regimen: string }[];
  labs: { name: string; value: string; reference: string; flag?: 'alto' | 'bajo' | 'normal' }[];
  infoRequests: CaseInfoRequest[];
  questions: CaseQuestion[];
  takeaways: string[];
  referenceIds: string[];
}

// ───────────────────────── Academia y evaluación ─────────────────────────
export type QuestionType = 'opcion-multiple' | 'verdadero-falso' | 'calculo' | 'asociacion';

export interface QuizQuestion {
  id: string;
  moduleId: string;
  type: QuestionType;
  difficulty: 1 | 2 | 3;
  prompt: string;
  options?: string[];
  /** Índice de la opción correcta (opción múltiple / V-F: 0=Verdadero, 1=Falso). */
  answerIndex?: number;
  /** Respuesta numérica + tolerancia relativa (cálculo). */
  numericAnswer?: { value: number; tolerance: number; unit: string };
  /** Pares para asociación. */
  pairs?: { left: string; right: string }[];
  explanation: string;
  tags: string[];
}

export interface LessonSection {
  heading: string;
  body: string;
}

export interface LearningModule {
  id: string;
  level: 1 | 2 | 3 | 4;
  title: string;
  summary: string;
  objectives: string[];
  sections: LessonSection[];
  keyConcepts: { term: string; definition: string }[];
  simulationRoute?: string;
  simulationLabel?: string;
  quizModuleId?: string;
  referenceIds: string[];
  status: 'completo' | 'en-desarrollo';
  minutes: number;
}

export interface QuizAttempt {
  id: string;
  at: string;
  moduleId: string;
  score: number;
  total: number;
}

export interface ReviewItem {
  questionId: string;
  /** Repetición espaciada (SM-2 simplificado). */
  interval: number;
  ease: number;
  due: string;
  reps: number;
}

export interface UserProgress {
  xp: number;
  completedLessons: string[];
  quizAttempts: QuizAttempt[];
  caseResults: { caseId: string; at: string; score: number; total: number }[];
  shiftResults: { id: string; at: string; score: number; patients: number; revenue: number }[];
  achievements: string[];
  review: Record<string, ReviewItem>;
  favorites: string[];
  goals: { id: string; text: string; done: boolean }[];
}
