/**
 * Sistema de unidades con validación dimensional.
 * Base interna: masa en g, volumen en L, cantidad en mol, tiempo en h.
 */
export type Dimension = 'masa' | 'volumen' | 'cantidad' | 'tiempo' | 'masa/volumen' | 'cantidad/volumen' | 'volumen/tiempo' | '1/tiempo';

interface UnitDef { dim: Dimension; f: number; label: string }

export const UNITS: Record<string, UnitDef> = {
  kg: { dim: 'masa', f: 1000, label: 'kilogramo' },
  g: { dim: 'masa', f: 1, label: 'gramo' },
  mg: { dim: 'masa', f: 1e-3, label: 'miligramo' },
  'µg': { dim: 'masa', f: 1e-6, label: 'microgramo' },
  ng: { dim: 'masa', f: 1e-9, label: 'nanogramo' },
  L: { dim: 'volumen', f: 1, label: 'litro' },
  dL: { dim: 'volumen', f: 0.1, label: 'decilitro' },
  mL: { dim: 'volumen', f: 1e-3, label: 'mililitro' },
  'µL': { dim: 'volumen', f: 1e-6, label: 'microlitro' },
  mol: { dim: 'cantidad', f: 1, label: 'mol' },
  mmol: { dim: 'cantidad', f: 1e-3, label: 'milimol' },
  'µmol': { dim: 'cantidad', f: 1e-6, label: 'micromol' },
  d: { dim: 'tiempo', f: 24, label: 'día' },
  h: { dim: 'tiempo', f: 1, label: 'hora' },
  min: { dim: 'tiempo', f: 1 / 60, label: 'minuto' },
  s: { dim: 'tiempo', f: 1 / 3600, label: 'segundo' },
  'g/L': { dim: 'masa/volumen', f: 1, label: 'gramo por litro' },
  'mg/mL': { dim: 'masa/volumen', f: 1, label: 'miligramo por mililitro' },
  'mg/L': { dim: 'masa/volumen', f: 1e-3, label: 'miligramo por litro' },
  'µg/mL': { dim: 'masa/volumen', f: 1e-3, label: 'microgramo por mililitro' },
  'ng/mL': { dim: 'masa/volumen', f: 1e-6, label: 'nanogramo por mililitro' },
  'mg/dL': { dim: 'masa/volumen', f: 1e-2, label: 'miligramo por decilitro' },
  '% p/v': { dim: 'masa/volumen', f: 10, label: 'gramos por 100 mL' },
  'mol/L': { dim: 'cantidad/volumen', f: 1, label: 'molar' },
  'mmol/L': { dim: 'cantidad/volumen', f: 1e-3, label: 'milimolar' },
  'µmol/L': { dim: 'cantidad/volumen', f: 1e-6, label: 'micromolar' },
  'L/h': { dim: 'volumen/tiempo', f: 1, label: 'litro por hora' },
  'mL/min': { dim: 'volumen/tiempo', f: 0.06, label: 'mililitro por minuto' },
  '1/h': { dim: '1/tiempo', f: 1, label: 'por hora' },
  '1/min': { dim: '1/tiempo', f: 60, label: 'por minuto' },
};

export class DimensionError extends Error {
  constructor(from: string, to: string) {
    super(`Error dimensional: no se puede convertir ${from} (${UNITS[from]?.dim ?? '?'}) a ${to} (${UNITS[to]?.dim ?? '?'}).`);
    this.name = 'DimensionError';
  }
}

export function convert(value: number, from: string, to: string): number {
  const a = UNITS[from];
  const b = UNITS[to];
  if (!a || !b) throw new Error(`Unidad desconocida: ${!a ? from : to}`);
  if (a.dim !== b.dim) throw new DimensionError(from, to);
  return (value * a.f) / b.f;
}

export function unitsOf(dim: Dimension): string[] {
  return Object.entries(UNITS).filter(([, u]) => u.dim === dim).map(([k]) => k);
}
