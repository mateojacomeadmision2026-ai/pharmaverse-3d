/** Utilidades ligeras del visor molecular (sin three.js) para no cargar WebGL hasta que se necesite. */
import { useState } from 'react';
import type { MolecularStructure } from '@/types';
import { ELEMENT_COLORS } from '@/data/molecules';

export type RenderMode = 'bolas' | 'espacial' | 'varillas';

export interface ViewerProps {
  mol: MolecularStructure;
  mode: RenderMode;
  showH: boolean;
  highlight: number[] | null;
  selected: number | null;
  onSelect: (i: number | null) => void;
  autoRotate: boolean;
  quality: 'alta' | 'equilibrada' | 'ahorro';
}

type Props = ViewerProps;

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Proyección 2D (respaldo sin WebGL): vista ortográfica del plano XY. */
export function MoleculeFallback2D({ mol, showH, highlight, selected, onSelect }: Pick<Props, 'mol' | 'showH' | 'highlight' | 'selected' | 'onSelect'>) {
  const [angle, setAngle] = useState(0);
  const pts = mol.atoms.map((a) => ({ x: a.x * Math.cos(angle) + a.z * Math.sin(angle), y: a.y, el: a.el }));
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const minX = Math.min(...xs) - 1.5, maxX = Math.max(...xs) + 1.5, minY = Math.min(...ys) - 1.5, maxY = Math.max(...ys) + 1.5;
  const hl = highlight ? new Set(highlight) : null;
  const vis = (i: number) => showH || mol.atoms[i]!.el !== 'H';
  return (
    <div className="h-full w-full">
      <svg viewBox={`${minX} ${-maxY} ${maxX - minX} ${maxY - minY}`} className="h-full w-full" role="img" aria-label="Proyección 2D de la molécula (modo sin WebGL)">
        {mol.bonds.filter((b) => vis(b.a) && vis(b.b)).map((b, i) => <line key={i} x1={pts[b.a]!.x} y1={-pts[b.a]!.y} x2={pts[b.b]!.x} y2={-pts[b.b]!.y} stroke="#94a3b8" strokeWidth={b.order > 1 && !b.arom ? 0.16 : 0.08} />)}
        {pts.map((p, i) => vis(i) && <circle key={i} cx={p.x} cy={-p.y} r={p.el === 'H' ? 0.22 : 0.38} fill={ELEMENT_COLORS[p.el] ?? '#ec4899'} stroke={selected === i ? '#f59e0b' : hl?.has(i) ? '#facc15' : '#0f172a'} strokeWidth={selected === i || hl?.has(i) ? 0.14 : 0.04} opacity={hl && !hl.has(i) ? 0.25 : 1} onClick={() => onSelect(selected === i ? null : i)} className="cursor-pointer" />)}
      </svg>
      <label className="sr-only" htmlFor="rot2d">Rotación</label>
      <input id="rot2d" type="range" min={0} max={6.28} step={0.05} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full" />
    </div>
  );
}

