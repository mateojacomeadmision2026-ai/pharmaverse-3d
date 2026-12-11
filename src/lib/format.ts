const nf = (d: number) => new Intl.NumberFormat('es-EC', { maximumFractionDigits: d, minimumFractionDigits: 0 });

/** Formatea con cifras significativas razonables para resultados científicos. */
export function fmt(x: number, digits = 3): string {
  if (!Number.isFinite(x)) return '—';
  if (x === 0) return '0';
  const abs = Math.abs(x);
  if (abs >= 1e5 || abs < 1e-3) return x.toExponential(Math.max(0, digits - 1)).replace('.', ',');
  const decimals = Math.max(0, digits - 1 - Math.floor(Math.log10(abs)));
  return nf(Math.min(decimals, 6)).format(x);
}

export function money(x: number): string {
  return new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' }).format(x);
}

export function pct(x: number, digits = 1): string {
  return `${nf(digits).format(x * 100)} %`;
}

export function dateEs(iso: string): string {
  const d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso);
  return d.toLocaleDateString('es-EC', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = Date.parse(fromIso.slice(0, 10) + 'T12:00:00Z');
  const b = Date.parse(toIso.slice(0, 10) + 'T12:00:00Z');
  return Math.round((b - a) / 86_400_000);
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
