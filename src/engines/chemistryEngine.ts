/**
 * chemistryEngine — Química farmacéutica cuantitativa (educativa).
 */

/** Henderson–Hasselbalch. Fracción ionizada para ácido débil: 1/(1+10^(pKa−pH)); base débil: 1/(1+10^(pH−pKa)). */
export function fractionIonized(pH: number, pKa: number, type: 'acido' | 'base'): number {
  return type === 'acido' ? 1 / (1 + Math.pow(10, pKa - pH)) : 1 / (1 + Math.pow(10, pH - pKa));
}

/** logD = logP − log10(1 + 10^(pH − pKa)) (ácido) o logP − log10(1 + 10^(pKa − pH)) (base). Supone que solo la forma neutra se reparte. */
export function logD(logP: number, pH: number, pKa: number, type: 'acido' | 'base'): number {
  return logP - Math.log10(1 + Math.pow(10, type === 'acido' ? pH - pKa : pKa - pH));
}

/** Coeficiente de reparto a partir de concentraciones en equilibrio: P = Coct/Cagua. */
export function partitionCoefficient(cOct: number, cWater: number) {
  if (!(cOct > 0 && cWater > 0)) throw new Error('Las concentraciones deben ser positivas.');
  const P = cOct / cWater;
  return { P, logP: Math.log10(P) };
}

/** Ley de Beer–Lambert: A = ε·b·c (ε en L·mol⁻¹·cm⁻¹, b en cm, c en mol/L). */
export function beerLambert(epsilon: number, pathCm: number, conc: number): number {
  return epsilon * pathCm * conc;
}

/** Regresión lineal por mínimos cuadrados (curva de calibración). */
export function linearRegression(xs: number[], ys: number[]) {
  if (xs.length !== ys.length || xs.length < 2) throw new Error('Se necesitan al menos dos pares de datos.');
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i]! - mx) * (ys[i]! - my);
    sxx += (xs[i]! - mx) ** 2;
    syy += (ys[i]! - my) ** 2;
  }
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  const r2 = syy === 0 ? 1 : (sxy * sxy) / (sxx * syy);
  return { slope, intercept, r2 };
}

/** Cromatografía: factor de retención k = (tR − t0)/t0. */
export function retentionFactor(tR: number, t0: number) {
  return (tR - t0) / t0;
}
/** Resolución Rs = 2·(tR2 − tR1)/(w1 + w2) (anchos en la base). */
export function resolution(tR1: number, tR2: number, w1: number, w2: number) {
  return (2 * (tR2 - tR1)) / (w1 + w2);
}
/** Selectividad α = k2/k1. */
export function selectivity(k1: number, k2: number) {
  return k2 / k1;
}
/** Señal de un cromatograma como suma de picos gaussianos (σ = w/4). */
export function chromatogram(peaks: { tR: number; w: number; height: number }[], tEnd: number, n = 400) {
  return Array.from({ length: n }, (_, i) => {
    const t = (tEnd * i) / (n - 1);
    const y = peaks.reduce((s, p) => s + p.height * Math.exp(-0.5 * ((t - p.tR) / (p.w / 4)) ** 2), 0);
    return { t, y };
  });
}

/** Regla de los cinco de Lipinski (evaluación orientativa de “drug-likeness” oral). */
export function lipinski(p: { mw: number; logP: number; hbd: number; hba: number }) {
  const violations: string[] = [];
  if (p.mw > 500) violations.push('Masa molecular > 500 Da');
  if (p.logP > 5) violations.push('logP > 5');
  if (p.hbd > 5) violations.push('Más de 5 donadores de enlace de hidrógeno');
  if (p.hba > 10) violations.push('Más de 10 aceptores de enlace de hidrógeno');
  return { violations, passes: violations.length <= 1 };
}
