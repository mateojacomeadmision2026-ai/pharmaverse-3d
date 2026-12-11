/**
 * toxicologyEngine — Conceptos cuantitativos de toxicología con compuestos FICTICIOS.
 * No incluye dosis letales ni información aplicable a intoxicaciones reales.
 */

/** Respuesta cuantal log-logística: P(d) = 1 / (1 + (D50/d)^pendiente). */
export function quantalResponse(dose: number, d50: number, slope: number): number {
  if (dose <= 0) return 0;
  return 1 / (1 + Math.pow(d50 / dose, slope));
}

/** Dosis que produce la fracción p de respuesta: Dp = D50·(p/(1−p))^(1/pendiente). */
export function doseForFraction(p: number, d50: number, slope: number): number {
  return d50 * Math.pow(p / (1 - p), 1 / slope);
}

/** Índice terapéutico (TD50/ED50) y margen de seguridad estándar (TD1/ED99). */
export function safetyIndices(ed50: number, td50: number, slopeE: number, slopeT: number) {
  const ti = td50 / ed50;
  const csm = doseForFraction(0.01, td50, slopeT) / doseForFraction(0.99, ed50, slopeE);
  return { ti, csm };
}

/**
 * Eliminación de Michaelis–Menten vs lineal (RK4).
 * dC/dt = −Vmax·C/(Km + C). Muestra por qué la saturación metabólica prolonga la exposición.
 */
export function michaelisMenten(c0: number, vmax: number, km: number, tEnd: number, n = 200) {
  const dt = tEnd / (n - 1);
  const rate = (c: number) => -(vmax * c) / (km + c);
  const points = [{ t: 0, mm: c0, linear: c0 }];
  let c = c0;
  const kLin = vmax / km; // aproximación lineal válida si C << Km
  for (let i = 1; i < n; i++) {
    const k1 = rate(c), k2 = rate(c + (dt * k1) / 2), k3 = rate(c + (dt * k2) / 2), k4 = rate(c + dt * k3);
    c = Math.max(0, c + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4));
    const t = i * dt;
    points.push({ t, mm: c, linear: c0 * Math.exp(-kLin * t) });
  }
  return points;
}
