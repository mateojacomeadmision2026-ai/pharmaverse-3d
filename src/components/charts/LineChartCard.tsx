import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceArea } from 'recharts';
import { fmt } from '@/lib/format';
import { useReducedMotion } from '@/hooks/usePreferences';

export interface Series { key: string; label: string; color: string; dashed?: boolean; width?: number }
export interface RefLine { y?: number; x?: number; label: string; color?: string }

/** Gráfico de líneas accesible: incluye resumen textual y tabla de datos opcional. */
export function SimLineChart({ data, xKey, series, xLabel, yLabel, height = 320, logY, logX, refLines = [], band, ariaLabel, xDomain, yDomain }: {
  data: Record<string, number | undefined>[];
  xKey: string;
  series: Series[];
  xLabel: string;
  yLabel: string;
  height?: number;
  logY?: boolean;
  logX?: boolean;
  refLines?: RefLine[];
  band?: { y1: number; y2: number; label: string };
  ariaLabel: string;
  xDomain?: [number | 'auto' | 'dataMin', number | 'auto' | 'dataMax'];
  yDomain?: [number | 'auto' | 'dataMin', number | 'auto' | 'dataMax'];
}) {
  const reduced = useReducedMotion();
  const rows = logY ? data.map((d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, k !== xKey && typeof v === 'number' && v <= 0 ? undefined : v]))) : data;
  const rowsX = logX ? rows.filter((r) => (r[xKey] as number) > 0) : rows;
  return (
    <figure role="group" aria-label={ariaLabel} className="w-full">
      <div style={{ height }} className="w-full text-xs">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rowsX} margin={{ top: 10, right: 16, bottom: 22, left: 6 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-200 dark:text-white/10" />
            <XAxis dataKey={xKey} type="number" scale={logX ? 'log' : 'auto'} domain={xDomain ?? (logX ? ['dataMin', 'dataMax'] : [0, 'dataMax'])} tickFormatter={(v: number) => fmt(v, 3)} stroke="currentColor" className="text-slate-500" label={{ value: xLabel, position: 'insideBottom', offset: -12, fill: 'currentColor' }} allowDataOverflow />
            <YAxis scale={logY ? 'log' : 'auto'} domain={yDomain ?? (logY ? ['auto', 'auto'] : [0, 'auto'])} tickFormatter={(v: number) => fmt(v, 3)} stroke="currentColor" className="text-slate-500" width={58} label={{ value: yLabel, angle: -90, position: 'insideLeft', fill: 'currentColor', style: { textAnchor: 'middle' } }} allowDataOverflow />
            <Tooltip formatter={(v: unknown, name: unknown) => [fmt(Number(v), 4), String(name)]} labelFormatter={(l: unknown) => `${xLabel}: ${fmt(Number(l), 4)}`} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
            <Legend verticalAlign="top" height={28} />
            {band && <ReferenceArea y1={band.y1} y2={band.y2} fill="#10b981" fillOpacity={0.08} label={{ value: band.label, position: 'insideTopRight', fill: '#059669', fontSize: 11 }} />}
            {refLines.map((r) => r.y !== undefined
              ? <ReferenceLine key={r.label} y={r.y} stroke={r.color ?? '#94a3b8'} strokeDasharray="4 4" label={{ value: r.label, position: 'insideTopLeft', fill: r.color ?? '#64748b', fontSize: 11 }} />
              : <ReferenceLine key={r.label} x={r.x} stroke={r.color ?? '#94a3b8'} strokeDasharray="4 4" label={{ value: r.label, position: 'top', fill: r.color ?? '#64748b', fontSize: 11 }} />)}
            {series.map((s) => <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={s.width ?? 2.25} strokeDasharray={s.dashed ? '6 4' : undefined} dot={false} isAnimationActive={!reduced} connectNulls />)}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

/** Tabla de datos plegable (accesibilidad y verificación). */
export function DataTable({ rows, columns, caption }: { rows: Record<string, number | undefined>[]; columns: { key: string; label: string }[]; caption: string }) {
  return (
    <details className="mt-2 text-sm">
      <summary className="cursor-pointer text-slate-600 dark:text-slate-300">Ver tabla de datos ({rows.length} filas)</summary>
      <div className="mt-2 max-h-64 overflow-auto rounded-xl ring-1 ring-slate-200 dark:ring-white/10">
        <table className="w-full text-xs">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-slate-50 dark:bg-ink-800"><tr>{columns.map((c) => <th key={c.key} className="px-2 py-1.5 text-left font-medium">{c.label}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="odd:bg-white even:bg-slate-50/50 dark:odd:bg-transparent dark:even:bg-white/5">{columns.map((c) => <td key={c.key} className="px-2 py-1 tabular-nums">{r[c.key] === undefined ? '—' : fmt(r[c.key]!, 4)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  );
}
