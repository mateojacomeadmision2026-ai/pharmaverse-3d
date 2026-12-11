/**
 * Visor 3D de moléculas con React Three Fiber.
 * Coordenadas precalculadas (OpenChemLib + MMFF94s+): no se generan en el navegador.
 */
import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ELEMENT_COLORS, VDW_RADII } from '@/data/molecules';

import type { ViewerProps as Props } from './moleculeShared';
export type { RenderMode } from './moleculeShared';


const UP = new THREE.Vector3(0, 1, 0);

function Bond({ a, b, order, radius, color, offsetDir }: { a: THREE.Vector3; b: THREE.Vector3; order: number; radius: number; color: string; offsetDir: THREE.Vector3 }) {
  const parts = useMemo(() => {
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize());
    const n = Math.min(order, 3);
    const gap = radius * 2.4;
    const offsets = n === 1 ? [0] : n === 2 ? [-gap / 2, gap / 2] : [-gap, 0, gap];
    return offsets.map((o) => ({ pos: mid.clone().add(offsetDir.clone().multiplyScalar(o)), q, len, r: n === 1 ? radius : radius * 0.6 }));
  }, [a, b, order, radius, offsetDir]);
  return (
    <>
      {parts.map((p, i) => (
        <mesh key={i} position={p.pos} quaternion={p.q}>
          <cylinderGeometry args={[p.r, p.r, p.len, 12]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      ))}
    </>
  );
}

function Molecule({ mol, mode, showH, highlight, selected, onSelect, autoRotate, quality }: Props) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (autoRotate && group.current) group.current.rotation.y += dt * 0.35; });
  const seg = quality === 'alta' ? 32 : quality === 'equilibrada' ? 20 : 10;
  const { positions, center } = useMemo(() => {
    const pos = mol.atoms.map((a) => new THREE.Vector3(a.x, a.y, a.z));
    const c = pos.reduce((s, p) => s.add(p), new THREE.Vector3()).multiplyScalar(1 / Math.max(pos.length, 1));
    return { positions: pos.map((p) => p.clone().sub(c)), center: c };
  }, [mol]);
  void center;
  const visible = (i: number) => showH || mol.atoms[i]!.el !== 'H';
  const hl = highlight ? new Set(highlight) : null;
  const atomRadius = (el: string) => (mode === 'espacial' ? VDW_RADII[el] ?? 1.6 : mode === 'varillas' ? 0.16 : (VDW_RADII[el] ?? 1.6) * 0.26);
  const bondRadius = mode === 'varillas' ? 0.16 : 0.09;

  return (
    <group ref={group}>
      {mol.atoms.map((a, i) => {
        if (!visible(i)) return null;
        const dim = hl && !hl.has(i);
        const isSel = selected === i;
        return (
          <mesh
            key={i}
            position={positions[i]}
            onClick={(e) => { e.stopPropagation(); onSelect(isSel ? null : i); }}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = ''; }}
          >
            <sphereGeometry args={[atomRadius(a.el) * (isSel ? 1.25 : 1), seg, seg]} />
            <meshStandardMaterial color={ELEMENT_COLORS[a.el] ?? '#ec4899'} roughness={0.35} metalness={0.05} transparent={!!dim} opacity={dim ? 0.18 : 1} emissive={isSel ? '#f59e0b' : hl?.has(i) ? '#facc15' : '#000000'} emissiveIntensity={isSel ? 0.6 : hl?.has(i) ? 0.35 : 0} />
          </mesh>
        );
      })}
      {mode !== 'espacial' && mol.bonds.map((b, i) => {
        if (!visible(b.a) || !visible(b.b)) return null;
        const pa = positions[b.a]!, pb = positions[b.b]!;
        const dir = pb.clone().sub(pa).normalize();
        const off = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 0, 1));
        if (off.lengthSq() < 1e-6) off.set(1, 0, 0);
        off.normalize();
        const dim = hl && !(hl.has(b.a) && hl.has(b.b));
        return <Bond key={i} a={pa} b={pb} order={mode === 'varillas' ? 1 : b.arom ? 1 : b.order} radius={bondRadius} color={dim ? '#64748b' : '#94a3b8'} offsetDir={off} />;
      })}
    </group>
  );
}

export default function MoleculeViewer(props: Props) {
  const dpr: [number, number] = props.quality === 'alta' ? [1, 2] : props.quality === 'equilibrada' ? [1, 1.5] : [1, 1];
  const radius = useMemo(() => Math.max(...props.mol.atoms.map((a) => Math.hypot(a.x, a.y, a.z))) || 6, [props.mol]);
  return (
    <Canvas dpr={dpr} camera={{ position: [0, 0, radius * 2.6 + 6], fov: 40 }} onPointerMissed={() => props.onSelect(null)} gl={{ antialias: props.quality !== 'ahorro', preserveDrawingBuffer: false }}>
      <color attach="background" args={['#0b1220']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[6, 8, 10]} intensity={1.15} />
      <directionalLight position={[-8, -4, -6]} intensity={0.35} />
      <Molecule {...props} />
      <OrbitControls enablePan={false} enableDamping minDistance={3} maxDistance={80} />
    </Canvas>
  );
}
