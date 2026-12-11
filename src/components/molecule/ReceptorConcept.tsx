import { useState } from 'react';
import { Segmented, Notice } from '@/components/ui';
import { useReducedMotion } from '@/hooks/usePreferences';

type Ligand = 'agonista' | 'antagonista' | 'parcial' | 'ninguno';

/** Animación ARTÍSTICA de unión ligando-receptor (no es un docking calculado). */
export function ReceptorConcept() {
  const [lig, setLig] = useState<Ligand>('agonista');
  const reduced = useReducedMotion();
  const bound = lig !== 'ninguno';
  const activation = lig === 'agonista' ? 1 : lig === 'parcial' ? 0.45 : 0;
  const color = lig === 'agonista' ? '#10b981' : lig === 'parcial' ? '#f59e0b' : lig === 'antagonista' ? '#e11d48' : '#94a3b8';
  return (
    <div>
      <Notice tone="warn" className="mb-3" title="Representación conceptual">Esta animación es artística y didáctica: no es un acoplamiento molecular (docking) calculado ni representa la estructura real de ningún receptor.</Notice>
      <Segmented label="Tipo de ligando" value={lig} onChange={setLig} options={[{ value: 'agonista', label: 'Agonista completo' }, { value: 'parcial', label: 'Agonista parcial' }, { value: 'antagonista', label: 'Antagonista' }, { value: 'ninguno', label: 'Sin ligando' }]} size="sm" />
      <svg viewBox="0 0 400 230" className="mt-3 w-full max-w-xl" role="img" aria-label={`Receptor ${bound ? `con ${lig}` : 'sin ligando'}; activación ${Math.round(activation * 100)} %`}>
        <rect x="0" y="150" width="400" height="26" fill="#cbd5e1" opacity="0.5" />
        <text x="8" y="168" fontSize="11" fill="#64748b">Membrana</text>
        <path d="M150 150 L150 70 Q150 50 170 50 L180 50 L180 80 Q200 100 220 80 L220 50 L230 50 Q250 50 250 70 L250 150 Z" fill="#8b5cf6" opacity="0.85" />
        <rect x="160" y="176" width="80" height="34" rx="8" fill={color} opacity={0.25 + activation * 0.75} style={{ transition: reduced ? 'none' : 'all 600ms ease' }} />
        <text x="200" y="198" fontSize="11" textAnchor="middle" fill="#0f172a">señal {Math.round(activation * 100)} %</text>
        <g style={{ transform: `translate(${bound ? 0 : 120}px, ${bound ? 0 : -40}px)`, transition: reduced ? 'none' : 'transform 900ms cubic-bezier(.2,.8,.2,1)' }}>
          {lig !== 'ninguno' && <circle cx="200" cy="72" r="15" fill={color} stroke="#0f172a" strokeWidth="1.5" />}
        </g>
        <text x="200" y="30" fontSize="12" textAnchor="middle" fill="#64748b">Sitio de unión (esquemático)</text>
      </svg>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        {lig === 'agonista' && 'Un agonista completo se une y estabiliza la conformación activa: eficacia intrínseca máxima.'}
        {lig === 'parcial' && 'Un agonista parcial ocupa el mismo sitio pero produce una respuesta submáxima aun con ocupación completa.'}
        {lig === 'antagonista' && 'Un antagonista se une sin activar y bloquea el acceso del agonista (afinidad sin eficacia).'}
        {lig === 'ninguno' && 'Sin ligando, el receptor permanece mayoritariamente en reposo.'}
      </p>
    </div>
  );
}
