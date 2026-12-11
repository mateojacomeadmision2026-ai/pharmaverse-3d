/**
 * formulationEngine — Ecuaciones de farmacia física y constructor conceptual de formulaciones.
 * Los valores por defecto son ILUSTRATIVOS. Nada de lo aquí calculado constituye una instrucción
 * verificada para fabricar medicamentos reales.
 */

export const R_GAS = 8.314; // J/(mol·K)
export const G = 9.81; // m/s²

/**
 * Noyes–Whitney: dM/dt = (D·A/h)·(Cs − C). Integrado en volumen V constante (condición no sink):
 * C(t) = Cs·(1 − e^(−k·t)), con k = D·A/(h·V). Unidades SI coherentes: D m²/s, A m², h m, V m³, Cs kg/m³ (= g/L).
 */
export function noyesWhitney(params: { D: number; A: number; h: number; V: number; Cs: number; dose: number }, tEnd: number, n = 121) {
  const { D, A, h, V, Cs, dose } = params;
  if (![D, A, h, V, Cs, dose].every((x) => x > 0)) throw new Error('Todos los parámetros deben ser positivos.');
  const k = (D * A) / (h * V); // 1/s
  // Fracción disuelta limitada por la dosis: masa máxima disoluble en V = Cs·V
  const maxDissolved = Math.min(dose, Cs * V);
  const points = Array.from({ length: n }, (_, i) => {
    const t = (tEnd * i) / (n - 1);
    const c = Cs * (1 - Math.exp(-k * t));
    const mass = Math.min(c * V, maxDissolved);
    return { t, pct: (mass / dose) * 100 };
  });
  return { k, points, sink: dose < 0.2 * Cs * V, maxPct: (maxDissolved / dose) * 100 };
}

/** Ley de Stokes: v = 2·r²·(ρp − ρf)·g / (9·η). r en m, ρ en kg/m³, η en Pa·s → v en m/s. */
export function stokesVelocity(r: number, rhoP: number, rhoF: number, eta: number): number {
  if (!(r > 0) || !(eta > 0)) throw new Error('Radio y viscosidad deben ser positivos.');
  return (2 * r * r * (rhoP - rhoF) * G) / (9 * eta);
}

/** HLB de una mezcla de tensioactivos: HLB = Σ fᵢ·HLBᵢ (fracciones en masa). */
export function hlbMix(items: { hlb: number; mass: number }[]): number {
  const total = items.reduce((s, i) => s + i.mass, 0);
  if (!(total > 0)) throw new Error('La masa total debe ser positiva.');
  return items.reduce((s, i) => s + (i.mass / total) * i.hlb, 0);
}

/** Fracción del tensioactivo A para alcanzar un HLB requerido con A y B: fA = (HLBreq − HLB_B)/(HLB_A − HLB_B). */
export function hlbBlend(required: number, hlbA: number, hlbB: number): number | null {
  if (hlbA === hlbB) return null;
  const f = (required - hlbB) / (hlbA - hlbB);
  return f >= 0 && f <= 1 ? f : null;
}

/** Arrhenius: k = A·e^(−Ea/(R·T)). Ea en J/mol, T en K. */
export function arrheniusK(A: number, Ea: number, T: number): number {
  return A * Math.exp(-Ea / (R_GAS * T));
}

/** Extrapola k a otra temperatura a partir de una referencia: k2 = k1·e^(−Ea/R·(1/T2 − 1/T1)). */
export function arrheniusExtrapolate(k1: number, T1: number, T2: number, Ea: number): number {
  return k1 * Math.exp((-Ea / R_GAS) * (1 / T2 - 1 / T1));
}

/** Tiempo para retener el 90 % (t90) en cinética de primer orden: t90 = ln(10/9)/k ≈ 0,105/k. */
export function t90FirstOrder(k: number): number {
  return Math.log(10 / 9) / k;
}

/** Tiempo hasta 90 % en orden cero: t90 = 0,1·C0/k0. */
export function t90ZeroOrder(c0: number, k0: number): number {
  return (0.1 * c0) / k0;
}

// ───────────────────── Constructor conceptual de formulaciones ─────────────────────
export type ExcipientRole = 'activo' | 'diluyente' | 'aglutinante' | 'desintegrante' | 'lubricante' | 'deslizante' | 'conservante' | 'emulsionante' | 'vehiculo' | 'viscosizante' | 'humectante' | 'regulador-ph' | 'edulcorante' | 'antioxidante';

export interface Excipient {
  id: string;
  name: string;
  role: ExcipientRole;
  note: string;
  /** Contribuciones conceptuales (0–1) a propiedades ilustrativas. */
  effects?: Partial<Record<'viscosidad' | 'disgregacion' | 'flujo' | 'estabilidad' | 'compactacion', number>>;
}

export const EXCIPIENTS: Excipient[] = [
  { id: 'api', name: 'Principio activo (ficticio)', role: 'activo', note: 'Sustancia responsable del efecto farmacológico.' },
  { id: 'lactosa', name: 'Lactosa monohidrato', role: 'diluyente', note: 'Diluyente de compresión; atención a intolerancia a la lactosa.', effects: { compactacion: 0.3 } },
  { id: 'mcc', name: 'Celulosa microcristalina', role: 'diluyente', note: 'Diluyente-aglutinante con buena compactabilidad.', effects: { compactacion: 0.5, disgregacion: 0.1 } },
  { id: 'pvp', name: 'Povidona (PVP)', role: 'aglutinante', note: 'Aglutinante en granulación húmeda.', effects: { compactacion: 0.4, disgregacion: -0.15 } },
  { id: 'almidon', name: 'Almidón de maíz', role: 'desintegrante', note: 'Desintegrante clásico por hinchamiento/capilaridad.', effects: { disgregacion: 0.3 } },
  { id: 'croscarmelosa', name: 'Croscarmelosa sódica', role: 'desintegrante', note: '“Superdesintegrante”: eficaz a bajas proporciones.', effects: { disgregacion: 0.55 } },
  { id: 'estearato-mg', name: 'Estearato de magnesio', role: 'lubricante', note: 'Reduce la fricción con la matriz; en exceso hidrofobiza y retrasa la disolución.', effects: { flujo: 0.2, disgregacion: -0.2 } },
  { id: 'silice', name: 'Dióxido de silicio coloidal', role: 'deslizante', note: 'Mejora el flujo del polvo.', effects: { flujo: 0.4 } },
  { id: 'parabenos', name: 'Metil/propilparabeno', role: 'conservante', note: 'Conservantes antimicrobianos para formas acuosas multidosis.', effects: { estabilidad: 0.4 } },
  { id: 'benzoato', name: 'Benzoato de sodio', role: 'conservante', note: 'Conservante eficaz a pH ácido.', effects: { estabilidad: 0.3 } },
  { id: 'polisorbato80', name: 'Polisorbato 80', role: 'emulsionante', note: 'Tensioactivo no iónico hidrófilo (HLB ≈ 15).', effects: { estabilidad: 0.3 } },
  { id: 'span80', name: 'Monooleato de sorbitano (Span 80)', role: 'emulsionante', note: 'Tensioactivo lipófilo (HLB ≈ 4,3).', effects: { estabilidad: 0.2 } },
  { id: 'agua', name: 'Agua purificada', role: 'vehiculo', note: 'Vehículo acuoso.' },
  { id: 'vaselina', name: 'Vaselina', role: 'vehiculo', note: 'Base oleosa oclusiva para ungüentos.', effects: { viscosidad: 0.6 } },
  { id: 'carbomero', name: 'Carbómero', role: 'viscosizante', note: 'Gelificante que requiere neutralización.', effects: { viscosidad: 0.7 } },
  { id: 'cmc', name: 'Carboximetilcelulosa sódica', role: 'viscosizante', note: 'Aumenta la viscosidad y reduce la sedimentación.', effects: { viscosidad: 0.5, estabilidad: 0.2 } },
  { id: 'glicerina', name: 'Glicerina', role: 'humectante', note: 'Humectante y cosolvente.', effects: { viscosidad: 0.15 } },
  { id: 'citrato', name: 'Tampón citrato', role: 'regulador-ph', note: 'Mantiene el pH dentro del rango de estabilidad.', effects: { estabilidad: 0.25 } },
  { id: 'sacarosa', name: 'Sacarosa', role: 'edulcorante', note: 'Edulcorante y viscosizante en jarabes.', effects: { viscosidad: 0.25 } },
  { id: 'edta', name: 'Edetato disódico', role: 'antioxidante', note: 'Quelante sinérgico de antioxidantes.', effects: { estabilidad: 0.2 } },
];
export const EXCIPIENT_MAP = new Map(EXCIPIENTS.map((e) => [e.id, e]));

export type DosageFormId = 'comprimido' | 'capsula' | 'solucion' | 'suspension' | 'emulsion' | 'crema' | 'gel' | 'unguento';

export const DOSAGE_FORMS: Record<DosageFormId, { label: string; required: ExcipientRole[]; recommended: ExcipientRole[]; description: string }> = {
  comprimido: { label: 'Comprimido', required: ['activo', 'diluyente', 'desintegrante', 'lubricante'], recommended: ['aglutinante', 'deslizante'], description: 'Forma sólida obtenida por compresión de polvos o granulados.' },
  capsula: { label: 'Cápsula dura', required: ['activo', 'diluyente'], recommended: ['deslizante', 'lubricante'], description: 'Polvo o granulado dentro de una cubierta (gelatina o HPMC).' },
  solucion: { label: 'Solución oral', required: ['activo', 'vehiculo'], recommended: ['conservante', 'regulador-ph', 'edulcorante'], description: 'Sistema monofásico: el fármaco está disuelto.' },
  suspension: { label: 'Suspensión oral', required: ['activo', 'vehiculo', 'viscosizante'], recommended: ['humectante', 'conservante'], description: 'Partículas sólidas dispersas en un líquido; debe redispersarse al agitar.' },
  emulsion: { label: 'Emulsión', required: ['activo', 'vehiculo', 'emulsionante'], recommended: ['conservante', 'viscosizante'], description: 'Dos líquidos inmiscibles estabilizados por tensioactivos.' },
  crema: { label: 'Crema', required: ['activo', 'vehiculo', 'emulsionante'], recommended: ['conservante', 'humectante'], description: 'Emulsión semisólida para uso cutáneo.' },
  gel: { label: 'Gel', required: ['activo', 'vehiculo', 'viscosizante'], recommended: ['conservante', 'humectante', 'regulador-ph'], description: 'Sistema semisólido con red polimérica.' },
  unguento: { label: 'Ungüento', required: ['activo', 'vehiculo'], recommended: [], description: 'Base oleosa, oclusiva, normalmente anhidra.' },
};

export interface FormulationAssessment {
  missingRequired: ExcipientRole[];
  missingRecommended: ExcipientRole[];
  warnings: string[];
  /** Índices conceptuales 0–100 (NO son mediciones). */
  indices: { viscosidad: number; disgregacion: number; flujo: number; estabilidad: number; compactacion: number };
}

export function assessFormulation(form: DosageFormId, components: { id: string; pct: number }[]): FormulationAssessment {
  const def = DOSAGE_FORMS[form];
  const roles = new Set(components.map((c) => EXCIPIENT_MAP.get(c.id)?.role).filter(Boolean) as ExcipientRole[]);
  const warnings: string[] = [];
  const total = components.reduce((s, c) => s + c.pct, 0);
  if (Math.abs(total - 100) > 0.5) warnings.push(`La suma de componentes es ${total.toFixed(1)} %: debe ser 100 %.`);
  const idx = { viscosidad: 20, disgregacion: 30, flujo: 30, estabilidad: 30, compactacion: 30 };
  for (const c of components) {
    const e = EXCIPIENT_MAP.get(c.id);
    if (!e?.effects) continue;
    for (const [k, v] of Object.entries(e.effects) as [keyof typeof idx, number][]) {
      // Efecto con saturación: el impacto crece con la proporción pero se satura
      idx[k] += v * 100 * (1 - Math.exp(-c.pct / 8));
    }
  }
  const mg = components.find((c) => c.id === 'estearato-mg');
  if (mg && mg.pct > 2) warnings.push('Estearato de magnesio > 2 %: riesgo conceptual de sobrelubricación (disolución más lenta).');
  const water = components.some((c) => c.id === 'agua');
  if (water && !roles.has('conservante') && ['solucion', 'suspension', 'emulsion', 'crema', 'gel'].includes(form)) warnings.push('Forma acuosa multidosis sin conservante: riesgo de contaminación microbiana.');
  if (form === 'unguento' && water) warnings.push('Un ungüento clásico es anhidro: el agua cambia el sistema a crema/emulsión.');
  if (['comprimido', 'capsula'].includes(form) && water) warnings.push('El agua no forma parte de la fórmula final de una forma sólida (solo como líquido de granulación).');
  const clamp = (x: number) => Math.max(0, Math.min(100, Math.round(x)));
  return {
    missingRequired: def.required.filter((r) => !roles.has(r)),
    missingRecommended: def.recommended.filter((r) => !roles.has(r)),
    warnings,
    indices: { viscosidad: clamp(idx.viscosidad), disgregacion: clamp(idx.disgregacion), flujo: clamp(idx.flujo), estabilidad: clamp(idx.estabilidad), compactacion: clamp(idx.compactacion) },
  };
}
