/**
 * pkEngine — Motor farmacocinético monocompartimental (educativo).
 *
 * Unidades: dosis en mg, volumen (Vd) en L, aclaramiento (CL) en L/h, tiempo en h,
 * constantes de velocidad en 1/h y concentración en mg/L (equivalente a µg/mL).
 *
 * Supuestos: modelo de un compartimento, cinética lineal (primer orden), parámetros constantes
 * en el tiempo, absorción de primer orden (vía oral), sin tiempo de latencia ni recirculación.
 * NO es una calculadora de dosis para personas reales.
 */
import type { ConcentrationPoint, PharmacokineticParameters, SimulationResult } from '@/types';

export const LN2 = Math.LN2;

export class PkValidationError extends Error {
  constructor(public readonly issues: string[]) {
    super(issues.join(' '));
    this.name = 'PkValidationError';
  }
}

export function eliminationConstant(cl: number, vd: number): number {
  return cl / vd;
}

export function halfLifeFromKe(ke: number): number {
  return LN2 / ke;
}

export function keFromHalfLife(t12: number): number {
  return LN2 / t12;
}

/** Valida parámetros; devuelve la lista de problemas (vacía si son válidos). */
export function validatePk(p: PharmacokineticParameters): string[] {
  const issues: string[] = [];
  const pos = (v: number | undefined, name: string) => {
    if (v === undefined || !Number.isFinite(v) || v <= 0) issues.push(`${name} debe ser un número positivo.`);
  };
  pos(p.dose, 'La dosis del modelo');
  pos(p.vd, 'El volumen de distribución');
  pos(p.cl, 'El aclaramiento');
  if (p.route === 'oral') {
    pos(p.ka, 'La constante de absorción ka');
    if (p.f === undefined || !Number.isFinite(p.f) || p.f <= 0 || p.f > 1) issues.push('La biodisponibilidad F debe estar entre 0 (exclusivo) y 1.');
  }
  return issues;
}

/** Concentración IV en bolo: C(t) = (D/Vd)·e^(−ke·t). */
export function concentrationIv(t: number, dose: number, vd: number, ke: number): number {
  if (t < 0) return 0;
  return (dose / vd) * Math.exp(-ke * t);
}

/**
 * Concentración oral con absorción de primer orden.
 * C(t) = F·D·ka / (Vd·(ka − ke)) · (e^(−ke·t) − e^(−ka·t))   para ka ≠ ke
 * C(t) = F·D·k·t·e^(−k·t) / Vd                                para ka = ke = k (límite analítico)
 */
export function concentrationOral(t: number, dose: number, vd: number, ke: number, ka: number, f: number): number {
  if (t < 0) return 0;
  const rel = Math.abs(ka - ke) / Math.max(ka, ke);
  if (rel < 1e-6) {
    const k = (ka + ke) / 2;
    return (f * dose * k * t * Math.exp(-k * t)) / vd;
  }
  return ((f * dose * ka) / (vd * (ka - ke))) * (Math.exp(-ke * t) - Math.exp(-ka * t));
}

/** Infusión de orden cero de duración T (h). */
export function concentrationInfusion(t: number, dose: number, vd: number, ke: number, duration: number): number {
  if (t <= 0) return 0;
  const cl = ke * vd;
  const r0 = dose / duration;
  if (t <= duration) return (r0 / cl) * (1 - Math.exp(-ke * t));
  const cEnd = (r0 / cl) * (1 - Math.exp(-ke * duration));
  return cEnd * Math.exp(-ke * (t - duration));
}

/** tmax analítico para la vía oral. */
export function tmaxOral(ka: number, ke: number): number {
  const rel = Math.abs(ka - ke) / Math.max(ka, ke);
  if (rel < 1e-6) return 1 / ((ka + ke) / 2);
  return Math.log(ka / ke) / (ka - ke);
}

/** AUC por la regla del trapecio lineal. */
export function trapezoidAuc(points: ConcentrationPoint[]): number {
  let auc = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    auc += ((a.c + b.c) / 2) * (b.t - a.t);
  }
  return auc;
}

export function timeGrid(tEnd: number, n = 241): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push((tEnd * i) / (n - 1));
  return out;
}

export interface SingleDoseOptions {
  tEnd: number;
  samples?: number;
  /** Duración de la infusión (h). Si se indica y la vía es IV, se modela infusión de orden cero. */
  infusionDuration?: number;
}

/** Simula una dosis única. Lanza PkValidationError si los parámetros no son válidos. */
export function simulateSingleDose(p: PharmacokineticParameters, opts: SingleDoseOptions): SimulationResult {
  const issues = validatePk(p);
  if (!Number.isFinite(opts.tEnd) || opts.tEnd <= 0) issues.push('El tiempo final debe ser positivo.');
  if (opts.infusionDuration !== undefined && !(opts.infusionDuration > 0)) issues.push('La duración de infusión debe ser positiva.');
  if (issues.length) throw new PkValidationError(issues);

  const ke = eliminationConstant(p.cl, p.vd);
  const halfLife = halfLifeFromKe(ke);
  const warnings: string[] = [];
  const grid = timeGrid(opts.tEnd, opts.samples ?? 241);
  let conc: (t: number) => number;
  let cmax: number;
  let tmax: number;
  let aucInf: number;

  if (p.route === 'oral') {
    const ka = p.ka as number;
    const f = p.f as number;
    conc = (t) => concentrationOral(t, p.dose, p.vd, ke, ka, f);
    tmax = tmaxOral(ka, ke);
    cmax = conc(tmax);
    aucInf = (f * p.dose) / p.cl;
    if (ka < ke) warnings.push('ka < ke: cinética “flip-flop”. La pendiente terminal refleja la absorción, no la eliminación.');
  } else if (opts.infusionDuration) {
    const T = opts.infusionDuration;
    conc = (t) => concentrationInfusion(t, p.dose, p.vd, ke, T);
    tmax = T;
    cmax = conc(T);
    aucInf = p.dose / p.cl;
  } else {
    conc = (t) => concentrationIv(t, p.dose, p.vd, ke);
    tmax = 0;
    cmax = p.dose / p.vd;
    aucInf = p.dose / p.cl;
  }
  const points = grid.map((t) => ({ t, c: conc(t) }));
  const aucTrapezoid = trapezoidAuc(points);
  if (opts.tEnd < 3.3 * halfLife) warnings.push('El horizonte simulado es menor que ~3,3 semividas: el AUC por trapecios no captura toda la exposición.');
  return { points, ke, halfLife, cmax, tmax, aucInf, aucTrapezoid, warnings };
}

export interface MultipleDoseOptions {
  tau: number;
  doses: number;
  tEnd: number;
  samples?: number;
}

export interface MultipleDoseResult {
  points: ConcentrationPoint[];
  ke: number;
  halfLife: number;
  accumulationFactor: number;
  cssAvg: number;
  /** Solo IV en bolo (analítico). */
  cssMax?: number;
  cssMin?: number;
  timeTo90: number;
  peakObserved: number;
}

/** Dosis múltiples por superposición (válida solo en cinética lineal). */
export function simulateMultipleDose(p: PharmacokineticParameters, o: MultipleDoseOptions): MultipleDoseResult {
  const issues = validatePk(p);
  if (!(o.tau > 0)) issues.push('El intervalo posológico τ debe ser positivo.');
  if (!(o.doses >= 1) || !Number.isInteger(o.doses)) issues.push('El número de dosis debe ser un entero ≥ 1.');
  if (!(o.tEnd > 0)) issues.push('El tiempo final debe ser positivo.');
  if (issues.length) throw new PkValidationError(issues);
  const ke = eliminationConstant(p.cl, p.vd);
  const single = (t: number) =>
    p.route === 'oral' ? concentrationOral(t, p.dose, p.vd, ke, p.ka as number, p.f as number) : concentrationIv(t, p.dose, p.vd, ke);
  const samples = o.samples ?? 600;
  const grid = timeGrid(o.tEnd, samples);
  // Añadimos los instantes de dosis para capturar picos IV exactos
  const times = new Set(grid);
  for (let i = 0; i < o.doses; i++) {
    const td = i * o.tau;
    if (td <= o.tEnd) times.add(td);
  }
  const sorted = [...times].sort((a, b) => a - b);
  const points = sorted.map((t) => {
    let c = 0;
    for (let i = 0; i < o.doses; i++) {
      const td = i * o.tau;
      if (t >= td) c += single(t - td);
    }
    return { t, c };
  });
  const r = 1 / (1 - Math.exp(-ke * o.tau));
  const f = p.route === 'oral' ? (p.f as number) : 1;
  const res: MultipleDoseResult = {
    points,
    ke,
    halfLife: halfLifeFromKe(ke),
    accumulationFactor: r,
    cssAvg: (f * p.dose) / (p.cl * o.tau),
    timeTo90: Math.log(10) / ke,
    peakObserved: Math.max(...points.map((x) => x.c)),
  };
  if (p.route === 'iv-bolo') {
    res.cssMax = (p.dose / p.vd) * r;
    res.cssMin = res.cssMax * Math.exp(-ke * o.tau);
  }
  return res;
}

export const PK_LIMITATIONS = [
  'Modelo de un compartimento: ignora la fase de distribución observada en muchos fármacos.',
  'Cinética lineal: no representa saturación metabólica (Michaelis–Menten) ni unión a proteínas no lineal.',
  'Parámetros constantes: no considera cambios de función renal/hepática, interacciones o variabilidad entre individuos.',
  'Absorción de primer orden sin tiempo de latencia; la absorción real puede ser de orden cero, irregular o con ventanas de absorción.',
  'Los parámetros predefinidos son sintéticos o didácticos y no describen a ningún medicamento comercial concreto.',
];
