/**
 * calculatorEngine — Cálculos farmacéuticos académicos con pasos explicados.
 * Ninguna función produce recomendaciones de dosis clínicas individualizadas.
 */
import { convert } from './units';

export interface Step { text: string; }
export interface CalcResult { value: number; unit: string; steps: string[]; check: string }

const f = (x: number, d = 4) => Number(x.toPrecision(d)).toLocaleString('es-EC', { maximumFractionDigits: 6 });

export function percentWV(massG: number, volumeMl: number): CalcResult {
  if (!(massG > 0 && volumeMl > 0)) throw new Error('Masa y volumen deben ser positivos.');
  const v = (massG / volumeMl) * 100;
  return { value: v, unit: '% p/v', steps: [`% p/v = (masa en g / volumen en mL) × 100`, `= (${f(massG)} g / ${f(volumeMl)} mL) × 100`, `= ${f(v)} % p/v`], check: `Comprobación: ${f(v)} g en 100 mL × (${f(volumeMl)}/100) = ${f((v * volumeMl) / 100)} g ✔` };
}

export function molarity(massG: number, mw: number, volumeL: number): CalcResult {
  if (!(massG > 0 && mw > 0 && volumeL > 0)) throw new Error('Los valores deben ser positivos.');
  const mol = massG / mw;
  const M = mol / volumeL;
  return { value: M, unit: 'mol/L', steps: [`n = m / PM = ${f(massG)} g / ${f(mw)} g/mol = ${f(mol)} mol`, `M = n / V = ${f(mol)} mol / ${f(volumeL)} L = ${f(M)} mol/L`], check: `Comprobación: ${f(M)} mol/L × ${f(volumeL)} L × ${f(mw)} g/mol = ${f(M * volumeL * mw)} g ✔` };
}

/** C1·V1 = C2·V2: resuelve la variable indicada como null. */
export function dilution(c1: number | null, v1: number | null, c2: number | null, v2: number | null): CalcResult & { solved: 'c1' | 'v1' | 'c2' | 'v2' } {
  const vals = { c1, v1, c2, v2 };
  const missing = (Object.keys(vals) as (keyof typeof vals)[]).filter((k) => vals[k] === null);
  if (missing.length !== 1) throw new Error('Debe dejarse exactamente una variable sin valor.');
  for (const [k, v] of Object.entries(vals)) if (v !== null && !(v > 0)) throw new Error(`${k.toUpperCase()} debe ser positivo.`);
  const m = missing[0]!;
  let value: number;
  if (m === 'c1') value = (c2! * v2!) / v1!;
  else if (m === 'v1') value = (c2! * v2!) / c1!;
  else if (m === 'c2') value = (c1! * v1!) / v2!;
  else value = (c1! * v1!) / c2!;
  const r = { ...vals, [m]: value } as Record<string, number>;
  const warn = r.c2! > r.c1! ? ' ⚠ C2 > C1: una dilución no puede aumentar la concentración.' : '';
  return {
    solved: m, value, unit: m.startsWith('c') ? 'unid. de concentración' : 'unid. de volumen',
    steps: ['C1·V1 = C2·V2', `${m.toUpperCase()} = ${m === 'c1' ? 'C2·V2/V1' : m === 'v1' ? 'C2·V2/C1' : m === 'c2' ? 'C1·V1/V2' : 'C1·V1/C2'}`, `${m.toUpperCase()} = ${f(value)}`],
    check: `Comprobación: C1·V1 = ${f(r.c1! * r.v1!)} y C2·V2 = ${f(r.c2! * r.v2!)} ✔${warn}`,
  };
}

/** Balance de masas en mezcla de dos soluciones del mismo soluto. */
export function mixConcentration(c1: number, v1: number, c2: number, v2: number): CalcResult {
  if (![v1, v2].every((x) => x > 0) || c1 < 0 || c2 < 0) throw new Error('Volúmenes positivos y concentraciones no negativas.');
  const c = (c1 * v1 + c2 * v2) / (v1 + v2);
  return { value: c, unit: 'misma unidad que C1/C2', steps: ['Masa total = C1·V1 + C2·V2', `= ${f(c1 * v1)} + ${f(c2 * v2)} = ${f(c1 * v1 + c2 * v2)}`, `Cfinal = masa total / (V1 + V2) = ${f(c)}`], check: `Comprobación: Cfinal está entre ${f(Math.min(c1, c2))} y ${f(Math.max(c1, c2))} ✔ (supone volúmenes aditivos)` };
}

export function halfLifeCalc(t12h: number, elapsedH: number): CalcResult & { ke: number; fraction: number } {
  if (!(t12h > 0) || elapsedH < 0) throw new Error('Semivida positiva y tiempo ≥ 0.');
  const ke = Math.LN2 / t12h;
  const fraction = Math.exp(-ke * elapsedH);
  return { ke, fraction, value: fraction * 100, unit: '% remanente', steps: [`ke = ln 2 / t½ = 0,693 / ${f(t12h)} h = ${f(ke)} h⁻¹`, `Fracción remanente = e^(−ke·t) = e^(−${f(ke)} × ${f(elapsedH)}) = ${f(fraction)}`, `Número de semividas transcurridas = ${f(elapsedH / t12h)}`], check: `Comprobación: (1/2)^(${f(elapsedH / t12h)}) = ${f(Math.pow(0.5, elapsedH / t12h))} ✔` };
}

export function clearanceCalc(ke: number, vdL: number): CalcResult {
  if (!(ke > 0 && vdL > 0)) throw new Error('Valores positivos.');
  const cl = ke * vdL;
  return { value: cl, unit: 'L/h', steps: ['CL = ke · Vd', `= ${f(ke)} h⁻¹ × ${f(vdL)} L = ${f(cl)} L/h`, `= ${f(convert(cl, 'L/h', 'mL/min'))} mL/min`], check: `Comprobación dimensional: (1/h)·L = L/h ✔` };
}

export function clearanceFromAuc(doseMg: number, aucMgHL: number, F = 1): CalcResult {
  if (!(doseMg > 0 && aucMgHL > 0 && F > 0 && F <= 1)) throw new Error('Dosis y AUC positivas; 0 < F ≤ 1.');
  const cl = (F * doseMg) / aucMgHL;
  return { value: cl, unit: 'L/h', steps: ['CL = F·D / AUC₀–∞', `= ${f(F)} × ${f(doseMg)} mg / ${f(aucMgHL)} mg·h/L = ${f(cl)} L/h`], check: 'Comprobación dimensional: mg / (mg·h/L) = L/h ✔' };
}

export function vdCalc(doseMg: number, c0MgL: number): CalcResult {
  if (!(doseMg > 0 && c0MgL > 0)) throw new Error('Valores positivos.');
  const vd = doseMg / c0MgL;
  return { value: vd, unit: 'L', steps: ['Vd = D / C₀ (bolo IV, modelo monocompartimental)', `= ${f(doseMg)} mg / ${f(c0MgL)} mg/L = ${f(vd)} L`], check: 'Comprobación dimensional: mg / (mg/L) = L ✔' };
}

/** Estima ke, t½, C0 y Vd por regresión de ln(C) frente a t (fase log-lineal). */
export function fitMonoexponential(points: { t: number; c: number }[], doseMg?: number) {
  const pts = points.filter((p) => p.c > 0 && Number.isFinite(p.t));
  if (pts.length < 2) throw new Error('Se requieren al menos dos concentraciones positivas.');
  const n = pts.length;
  const xs = pts.map((p) => p.t);
  const ys = pts.map((p) => Math.log(p.c));
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i]! - mx) * (ys[i]! - my); sxx += (xs[i]! - mx) ** 2; syy += (ys[i]! - my) ** 2; }
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  const ke = -slope;
  const c0 = Math.exp(intercept);
  const r2 = syy === 0 ? 1 : (sxy * sxy) / (sxx * syy);
  return { ke, halfLife: Math.LN2 / ke, c0, r2, vd: doseMg ? doseMg / c0 : undefined, valid: ke > 0 };
}

export function descriptiveStats(values: number[]) {
  const xs = values.filter((v) => Number.isFinite(v));
  if (xs.length < 2) throw new Error('Se requieren al menos dos valores.');
  const n = xs.length;
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  const sorted = [...xs].sort((a, b) => a - b);
  const median = n % 2 ? sorted[(n - 1) / 2]! : (sorted[n / 2 - 1]! + sorted[n / 2]!) / 2;
  const sd = Math.sqrt(xs.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1));
  return { n, mean, median, sd, cv: sd / mean, min: sorted[0]!, max: sorted[n - 1]!, sem: sd / Math.sqrt(n) };
}

/** Cuantil t de Student de una cola al 95 % (para IC 90 % bilateral). */
export function t95(df: number): number {
  const table = [6.314, 2.92, 2.353, 2.132, 2.015, 1.943, 1.895, 1.86, 1.833, 1.812, 1.796, 1.782, 1.771, 1.761, 1.753, 1.746, 1.74, 1.734, 1.729, 1.725, 1.721, 1.717, 1.714, 1.711, 1.708, 1.706, 1.703, 1.701, 1.699, 1.697];
  if (df < 1) throw new Error('gl ≥ 1');
  if (df <= 30) return table[Math.round(df) - 1]!;
  if (df <= 40) return 1.697 + ((1.684 - 1.697) * (df - 30)) / 10;
  if (df <= 60) return 1.684 + ((1.671 - 1.684) * (df - 40)) / 20;
  if (df <= 120) return 1.671 + ((1.658 - 1.671) * (df - 60)) / 60;
  return 1.645;
}

/**
 * Bioequivalencia conceptual (diseño pareado simplificado): razón de medias geométricas Test/Referencia
 * e IC 90 % a partir de las diferencias de logaritmos. Criterio orientativo 80,00–125,00 %.
 * Un estudio real usa ANOVA con efectos de secuencia, periodo y sujeto.
 */
export function bioequivalence(test: number[], ref: number[]) {
  if (test.length !== ref.length || test.length < 3) throw new Error('Se requieren ≥ 3 pares de datos.');
  if ([...test, ...ref].some((x) => !(x > 0))) throw new Error('Todos los valores deben ser positivos.');
  const d = test.map((t, i) => Math.log(t) - Math.log(ref[i]!));
  const n = d.length;
  const mean = d.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(d.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1));
  const se = sd / Math.sqrt(n);
  const t = t95(n - 1);
  const gmr = Math.exp(mean);
  const lower = Math.exp(mean - t * se);
  const upper = Math.exp(mean + t * se);
  return { gmr, lower, upper, n, bioequivalent: lower >= 0.8 && upper <= 1.25 };
}

/** Cockcroft–Gault (mL/min) — SOLO para pacientes ficticios en casos educativos. */
export function cockcroftGault(age: number, weightKg: number, scrMgDl: number, sex: 'F' | 'M'): CalcResult {
  if (!(age > 0 && weightKg > 0 && scrMgDl > 0)) throw new Error('Valores positivos.');
  const base = ((140 - age) * weightKg) / (72 * scrMgDl);
  const v = sex === 'F' ? base * 0.85 : base;
  return { value: v, unit: 'mL/min', steps: ['CrCl = (140 − edad) × peso / (72 × Cr sérica)' + (sex === 'F' ? ' × 0,85' : ''), `= (140 − ${age}) × ${f(weightKg)} / (72 × ${f(scrMgDl)})${sex === 'F' ? ' × 0,85' : ''}`, `= ${f(v)} mL/min`], check: 'Estimación con limitaciones (peso extremo, creatinina inestable, edad avanzada). Uso exclusivamente educativo.' };
}
