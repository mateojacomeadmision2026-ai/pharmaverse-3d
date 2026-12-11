// Genera src/data/molecules/molecules.generated.json a partir de SMILES curados.
// Usa OpenChemLib (BSD-3) para: fórmula, masa, coordenadas 3D (ConformerGenerator + MMFF94s),
// descriptores calculados (cLogP, PSA, HBA, HBD) y estereodescriptores CIP.
// Ejecutar: npm run molecules
import OCL from 'openchemlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { Molecule, ConformerGenerator, ForceFieldMMFF94, MoleculeProperties } = OCL;
OCL.Resources.registerFromNodejs();
const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '../src/data/molecules/molecules.generated.json');

/** SMILES isoméricos + fórmula esperada (control de calidad: si no coincide, el script falla). */
const SOURCES = [
  { id: 'aspirin', smiles: 'CC(=O)Oc1ccccc1C(=O)O', formula: 'C9H8O4' },
  { id: 'paracetamol', smiles: 'CC(=O)Nc1ccc(O)cc1', formula: 'C8H9NO2' },
  { id: 'ibuprofen', smiles: 'CC(C)Cc1ccc(cc1)C(C)C(=O)O', formula: 'C13H18O2' },
  { id: 'naproxen', smiles: 'COc1ccc2cc([C@H](C)C(=O)O)ccc2c1', formula: 'C14H14O3', expectCIP: ['S'] },
  { id: 'diclofenac', smiles: 'OC(=O)Cc1ccccc1Nc1c(Cl)cccc1Cl', formula: 'C14H11Cl2NO2' },
  { id: 'caffeine', smiles: 'Cn1cnc2c1c(=O)n(C)c(=O)n2C', formula: 'C8H10N4O2' },
  { id: 'metformin', smiles: 'CN(C)C(=N)N=C(N)N', formula: 'C4H11N5' },
  { id: 'salbutamol', smiles: 'CC(C)(C)NCC(O)c1ccc(O)c(CO)c1', formula: 'C13H21NO3' },
  { id: 'lidocaine', smiles: 'CCN(CC)CC(=O)Nc1c(C)cccc1C', formula: 'C14H22N2O' },
  { id: 'amoxicillin', smiles: 'CC1([C@@H](N2[C@H](S1)[C@@H](C2=O)NC(=O)[C@@H](C3=CC=C(C=C3)O)N)C(=O)O)C', formula: 'C16H19N3O5S' },
  { id: 'diazepam', smiles: 'CN1C(=O)CN=C(c2ccccc2)c2cc(Cl)ccc12', formula: 'C16H13ClN2O' },
  { id: 'omeprazole', smiles: 'COc1ccc2[nH]c(nc2c1)S(=O)Cc1ncc(C)c(OC)c1C', formula: 'C17H19N3O3S' },
  { id: 'morphine', smiles: 'CN1CC[C@]23[C@@H]4[C@H]1CC5=C2C(=C(C=C5)O)O[C@H]3[C@H](C=C4)O', formula: 'C17H19NO3' },
  { id: 'furosemide', smiles: 'NS(=O)(=O)c1cc(C(=O)O)c(NCc2ccco2)cc1Cl', formula: 'C12H11ClN2O5S' },
  { id: 'hydrochlorothiazide', smiles: 'NS(=O)(=O)c1cc2c(cc1Cl)NCNS2(=O)=O', formula: 'C7H8ClN3O4S2' },
  { id: 'warfarin', smiles: 'CC(=O)CC(c1ccccc1)c1c(O)c2ccccc2oc1=O', formula: 'C19H16O4' },
  { id: 'ciprofloxacin', smiles: 'OC(=O)c1cn(C2CC2)c2cc(N3CCNCC3)c(F)cc2c1=O', formula: 'C17H18FN3O3' },
  { id: 'propranolol', smiles: 'CC(C)NCC(O)COc1cccc2ccccc12', formula: 'C16H21NO2' },
  { id: 'atenolol', smiles: 'CC(C)NCC(O)COc1ccc(CC(N)=O)cc1', formula: 'C14H22N2O3' },
  { id: 'metoprolol', smiles: 'COCCc1ccc(OCC(O)CNC(C)C)cc1', formula: 'C15H25NO3' },
  { id: 'loratadine', smiles: 'CCOC(=O)N1CCC(=C2c3ccc(Cl)cc3CCc3cccnc23)CC1', formula: 'C22H23ClN2O2' },
  { id: 'amlodipine', smiles: 'CCOC(=O)C1=C(COCCN)NC(C)=C(C(=O)OC)C1c1ccccc1Cl', formula: 'C20H25ClN2O5' },
  { id: 'losartan', smiles: 'CCCCc1nc(Cl)c(CO)n1Cc1ccc(cc1)-c1ccccc1-c1nn[nH]n1', formula: 'C22H23ClN6O' },
  { id: 'captopril', smiles: 'C[C@H](CS)C(=O)N1CCC[C@H]1C(=O)O', formula: 'C9H15NO3S', expectCIP: ['S', 'S'] },
  { id: 'fluoxetine', smiles: 'CNCCC(Oc1ccc(cc1)C(F)(F)F)c1ccccc1', formula: 'C17H18F3NO' },
  { id: 'clopidogrel', smiles: 'COC(=O)[C@H](C1=CC=CC=C1Cl)N2CCC3=C(C2)C=CS3', formula: 'C16H16ClNO2S', expectCIP: ['S'] },
  { id: 'epinephrine', smiles: 'CNC[C@H](O)c1ccc(O)c(O)c1', formula: 'C9H13NO3', expectCIP: ['R'] },
  { id: 'histamine', smiles: 'NCCc1c[nH]cn1', formula: 'C5H9N3' },
];

const AW = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, S: 32.06, F: 18.998, Cl: 35.45, Br: 79.904, I: 126.904, P: 30.974 };

function detectGroups(mol) {
  mol.ensureHelperArrays(Molecule.cHelperRings);
  const n = mol.getAllAtoms();
  const label = (a) => mol.getAtomLabel(a);
  const nbrs = (a) => {
    const r = [];
    for (let i = 0; i < mol.getAllConnAtoms(a); i++) r.push({ atom: mol.getConnAtom(a, i), order: mol.getBondOrder(mol.getConnBond(a, i)), arom: mol.isAromaticBond(mol.getConnBond(a, i)) });
    return r;
  };
  const heavy = (a) => label(a) !== 'H';
  const isAromAtom = (a) => mol.isAromaticAtom(a);
  const groups = [];
  const add = (key, atoms) => {
    const sig = key + ':' + [...atoms].sort((x, y) => x - y).join(',');
    if (!groups.some((g) => g.sig === sig)) groups.push({ sig, key, atoms: [...atoms].sort((x, y) => x - y) });
  };
  for (let a = 0; a < n; a++) {
    const L = label(a);
    const nb = nbrs(a);
    const hNb = nb.filter((x) => label(x.atom) === 'H');
    if (L === 'C' && !isAromAtom(a)) {
      const dO = nb.find((x) => label(x.atom) === 'O' && x.order === 2);
      if (dO) {
        const sO = nb.filter((x) => label(x.atom) === 'O' && x.order === 1);
        const sN = nb.filter((x) => label(x.atom) === 'N' && x.order === 1);
        if (sO.length) {
          for (const o of sO) {
            const oH = nbrs(o.atom).filter((x) => label(x.atom) === 'H');
            if (oH.length) add('carboxylic_acid', [a, dO.atom, o.atom, ...oH.map((x) => x.atom)]);
            else add(mol.isRingAtom(o.atom) ? 'lactone' : 'ester', [a, dO.atom, o.atom]);
          }
        } else if (sN.length) {
          add('amide', [a, dO.atom, ...sN.map((x) => x.atom)]);
        } else {
          const cN = nb.filter((x) => label(x.atom) === 'C');
          if (cN.length === 2) add('ketone', [a, dO.atom]);
          else if (hNb.length) add('aldehyde', [a, dO.atom]);
        }
      }
    }
    if (L === 'C' && isAromAtom(a)) {
      // C=O exocíclico sobre anillo aromático (p. ej. quinolona, cumarina)
      const dO = nb.find((x) => label(x.atom) === 'O' && x.order === 2);
      if (dO) add('carbonyl_ring', [a, dO.atom]);
    }
    if (L === 'O') {
      const H = hNb.map((x) => x.atom);
      const heavyNb = nb.filter((x) => heavy(x.atom));
      if (H.length === 1 && heavyNb.length === 1) {
        const c = heavyNb[0].atom;
        const cNb = nbrs(c);
        const isAcid = cNb.some((x) => label(x.atom) === 'O' && x.order === 2);
        const sp2 = cNb.some((x) => x.order === 2 && label(x.atom) === 'C');
        if (!isAcid) add(isAromAtom(c) ? 'phenol' : sp2 ? 'enol' : 'hydroxyl', [a, c, ...H]);
      } else if (H.length === 0 && heavyNb.length === 2 && heavyNb.every((x) => label(x.atom) === 'C' && x.order === 1) && !mol.isAromaticAtom(a)) {
        const carbonyl = heavyNb.some((x) => nbrs(x.atom).some((y) => label(y.atom) === 'O' && y.order === 2));
        if (!carbonyl) add('ether', [a, ...heavyNb.map((x) => x.atom)]);
      }
    }
    if (L === 'N' && !isAromAtom(a)) {
      const heavyNb = nb.filter((x) => heavy(x.atom));
      const H = hNb.map((x) => x.atom);
      const allSingleC = heavyNb.every((x) => label(x.atom) === 'C' && x.order === 1);
      const acyl = heavyNb.some((x) => label(x.atom) === 'S' || nbrs(x.atom).some((y) => (label(y.atom) === 'O' || label(y.atom) === 'S') && y.order === 2));
      const onAmidineC = heavyNb.some((x) => label(x.atom) === 'C' && nbrs(x.atom).some((y) => label(y.atom) === 'N' && y.order === 2 && y.atom !== a));
      if (allSingleC && !acyl && !onAmidineC) {
        const anyArom = heavyNb.some((x) => isAromAtom(x.atom));
        const deg = heavyNb.length;
        const key = deg === 1 ? 'amine_primary' : deg === 2 ? 'amine_secondary' : 'amine_tertiary';
        add(anyArom ? 'aryl_amine' : key, [a, ...H]);
      }
    }
    if (L === 'C' && !isAromAtom(a)) {
      const nN = nb.filter((x) => label(x.atom) === 'N');
      const dN = nN.find((x) => x.order === 2);
      if (dN && nN.length >= 2) add('guanidine_amidine', [a, ...nN.map((x) => x.atom)]);
      else if (dN) add('imine', [a, dN.atom]);
    }
    if (L === 'S') {
      const dO = nb.filter((x) => label(x.atom) === 'O' && x.order === 2);
      const sN = nb.filter((x) => label(x.atom) === 'N');
      if (dO.length === 2 && sN.length) add('sulfonamide', [a, ...dO.map((x) => x.atom), ...sN.map((x) => x.atom)]);
      else if (dO.length === 1) add('sulfoxide', [a, dO[0].atom]);
      else if (hNb.length) add('thiol', [a, ...hNb.map((x) => x.atom)]);
      else if (!isAromAtom(a) && nb.filter((x) => heavy(x.atom)).length === 2 && dO.length === 0) add('thioether', [a]);
    }
    if (['F', 'Cl', 'Br', 'I'].includes(L)) add('halogen', [a]);
  }
  // Anillos aromáticos
  const rc = mol.getRingSet();
  for (let r = 0; r < rc.getSize(); r++) {
    if (rc.isAromatic(r)) {
      const atoms = rc.getRingAtoms(r);
      const hetero = atoms.some((x) => label(x) !== 'C');
      add(hetero ? 'heteroaromatic_ring' : 'aromatic_ring', atoms);
    }
  }
  // C=C no aromático
  for (let b = 0; b < mol.getAllBonds(); b++) {
    if (mol.getBondOrder(b) === 2 && !mol.isAromaticBond(b)) {
      const a1 = mol.getBondAtom(0, b), a2 = mol.getBondAtom(1, b);
      if (label(a1) === 'C' && label(a2) === 'C') add('alkene', [a1, a2]);
    }
  }
  return groups.map(({ key, atoms }) => ({ key, atoms }));
}

function hill(f) {
  const counts = {};
  for (const [, el, n] of f.replace(/\s/g, '').matchAll(/([A-Z][a-z]?)(\d*)/g)) counts[el] = (counts[el] ?? 0) + (n ? +n : 1);
  const keys = Object.keys(counts).sort((a, b) => (a === 'C' ? -1 : b === 'C' ? 1 : a === 'H' ? -1 : b === 'H' ? 1 : a.localeCompare(b)));
  return keys.map((k) => k + (counts[k] > 1 ? counts[k] : '')).join('');
}

const results = [];
for (const src of SOURCES) {
  const mol = Molecule.fromSmiles(src.smiles);
  const mf = mol.getMolecularFormula();
  const formula = hill(mf.formula);
  if (formula !== hill(src.formula)) throw new Error(`${src.id}: fórmula ${formula} ≠ esperada ${src.formula}`);
  // CIP sobre la molécula 2D original
  mol.ensureHelperArrays(Molecule.cHelperCIP);
  const cip = [];
  for (let a = 0; a < mol.getAtoms(); a++) {
    const p = mol.getAtomCIPParity(a);
    if (p === 1 || p === 2) cip.push({ atom: a, label: p === 1 ? 'R' : 'S' });
  }
  if (src.expectCIP && cip.map((c) => c.label).join() !== src.expectCIP.join()) {
    throw new Error(`${src.id}: CIP ${cip.map((c) => c.label).join()} ≠ ${src.expectCIP.join()}`);
  }
  const props = new MoleculeProperties(mol);
  const gen = new ConformerGenerator(42);
  const conf = gen.getOneConformerAsMolecule(mol.getCompactCopy());
  if (!conf) throw new Error(`${src.id}: sin confórmero`);
  try {
    const ff = new ForceFieldMMFF94(conf, 'MMFF94s+');
    ff.minimise({ maxIts: 4000 });
  } catch (e) {
    console.warn(`${src.id}: MMFF94 no aplicado (${e.message})`);
  }
  conf.ensureHelperArrays(Molecule.cHelperRings);
  const n = conf.getAllAtoms();
  let cx = 0, cy = 0, cz = 0;
  for (let a = 0; a < n; a++) { cx += conf.getAtomX(a); cy += conf.getAtomY(a); cz += conf.getAtomZ(a); }
  cx /= n; cy /= n; cz /= n;
  const atoms = [];
  let mass = 0;
  for (let a = 0; a < n; a++) {
    const el = conf.getAtomLabel(a);
    mass += AW[el] ?? 0;
    atoms.push({ el, x: +(conf.getAtomX(a) - cx).toFixed(3), y: +(conf.getAtomY(a) - cy).toFixed(3), z: +(conf.getAtomZ(a) - cz).toFixed(3), arom: conf.isAromaticAtom(a) || undefined, charge: conf.getAtomCharge(a) || undefined });
  }
  const bonds = [];
  for (let b = 0; b < conf.getAllBonds(); b++) {
    bonds.push({ a: conf.getBondAtom(0, b), b: conf.getBondAtom(1, b), order: conf.getBondOrder(b), arom: conf.isAromaticBond(b) || undefined });
  }
  // los índices de átomos pesados del confórmero coinciden con los de la molécula original (H se añaden al final)
  results.push({
    id: src.id,
    smiles: src.smiles,
    formula,
    molecularWeight: +mf.relativeWeight.toFixed(2),
    monoisotopicMass: +mf.absoluteWeight.toFixed(4),
    massCheck: +mass.toFixed(2),
    computed: {
      cLogP: +props.logP.toFixed(2),
      tpsa: +props.polarSurfaceArea.toFixed(1),
      hbondAcceptors: props.acceptorCount,
      hbondDonors: props.donorCount,
      rotatableBonds: props.rotatableBondCount,
      stereoCenters: props.stereoCenterCount,
    },
    cip,
    functionalGroups: detectGroups(conf),
    atoms,
    bonds,
  });
  console.log(`${src.id.padEnd(20)} ${formula.padEnd(14)} MW ${mf.relativeWeight.toFixed(2)} atoms ${n} CIP ${cip.map((c) => c.label).join('') || '-'} groups ${[...new Set(results.at(-1).functionalGroups.map((g) => g.key))].join(',')}`);
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ generator: 'openchemlib ' + (OCL.version ?? ''), generatedAt: new Date().toISOString().slice(0, 10), molecules: results }));
console.log('OK →', out);
