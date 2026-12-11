/**
 * Metadatos de presentación para las estructuras 3D precalculadas (OpenChemLib, MMFF94s+).
 * El JSON se carga de forma diferida para no inflar el paquete inicial.
 */
import type { MolecularStructure } from '@/types';

export const MOLECULE_NAMES: Record<string, string> = {
  aspirin: 'Ácido acetilsalicílico', paracetamol: 'Paracetamol', ibuprofen: 'Ibuprofeno', naproxen: 'Naproxeno', diclofenac: 'Diclofenaco',
  caffeine: 'Cafeína', metformin: 'Metformina', salbutamol: 'Salbutamol', lidocaine: 'Lidocaína', amoxicillin: 'Amoxicilina',
  diazepam: 'Diazepam', omeprazole: 'Omeprazol', morphine: 'Morfina', furosemide: 'Furosemida', hydrochlorothiazide: 'Hidroclorotiazida',
  warfarin: 'Warfarina', ciprofloxacin: 'Ciprofloxacino', propranolol: 'Propranolol', atenolol: 'Atenolol', metoprolol: 'Metoprolol',
  loratadine: 'Loratadina', amlodipine: 'Amlodipino', losartan: 'Losartán', captopril: 'Captopril', fluoxetine: 'Fluoxetina',
  clopidogrel: 'Clopidogrel', epinephrine: 'Adrenalina (epinefrina)', histamine: 'Histamina',
};

/** Molécula → monografía del atlas (si existe). */
export const MOLECULE_TO_DRUG: Record<string, string> = {
  aspirin: 'acido-acetilsalicilico', paracetamol: 'paracetamol', ibuprofen: 'ibuprofeno', naproxen: 'naproxeno', diclofenac: 'diclofenaco',
  metformin: 'metformina', salbutamol: 'salbutamol', lidocaine: 'lidocaina', amoxicillin: 'amoxicilina', diazepam: 'diazepam', omeprazole: 'omeprazol',
  morphine: 'morfina', furosemide: 'furosemida', hydrochlorothiazide: 'hidroclorotiazida', warfarin: 'warfarina', ciprofloxacin: 'ciprofloxacino',
  propranolol: 'propranolol', atenolol: 'atenolol', metoprolol: 'metoprolol', loratadine: 'loratadina', amlodipine: 'amlodipino', losartan: 'losartan',
  captopril: 'captopril', fluoxetine: 'fluoxetina', clopidogrel: 'clopidogrel', epinephrine: 'adrenalina',
};

export const FG_LABELS: Record<string, string> = {
  carboxylic_acid: 'Ácido carboxílico', ester: 'Éster', lactone: 'Lactona', amide: 'Amida', ketone: 'Cetona', aldehyde: 'Aldehído',
  carbonyl_ring: 'Carbonilo en anillo', phenol: 'Fenol', enol: 'Enol', hydroxyl: 'Hidroxilo (alcohol)', ether: 'Éter',
  amine_primary: 'Amina primaria', amine_secondary: 'Amina secundaria', amine_tertiary: 'Amina terciaria', aryl_amine: 'Arilamina (anilina)',
  guanidine_amidine: 'Guanidina / amidina', imine: 'Imina', sulfonamide: 'Sulfonamida', sulfoxide: 'Sulfóxido', thiol: 'Tiol', thioether: 'Tioéter',
  halogen: 'Halógeno', aromatic_ring: 'Anillo aromático', heteroaromatic_ring: 'Anillo heteroaromático', alkene: 'Alqueno',
};

export const ELEMENT_NAMES: Record<string, string> = { H: 'Hidrógeno', C: 'Carbono', N: 'Nitrógeno', O: 'Oxígeno', S: 'Azufre', F: 'Flúor', Cl: 'Cloro', Br: 'Bromo', P: 'Fósforo', I: 'Yodo' };

/** Colores CPK/Jmol habituales. */
export const ELEMENT_COLORS: Record<string, string> = { H: '#f8fafc', C: '#475569', N: '#3b6cf5', O: '#ef4444', S: '#eab308', F: '#4ade80', Cl: '#22c55e', Br: '#a16207', P: '#f97316', I: '#7c3aed' };

/** Radios de van der Waals (Å, Bondi 1964) y covalentes aproximados para la representación. */
export const VDW_RADII: Record<string, number> = { H: 1.2, C: 1.7, N: 1.55, O: 1.52, S: 1.8, F: 1.47, Cl: 1.75, Br: 1.85, P: 1.8, I: 1.98 };

export interface MoleculeFile { generator: string; generatedAt: string; molecules: MolecularStructure[] }

let cache: Promise<MoleculeFile> | null = null;
export function loadMolecules(): Promise<MoleculeFile> {
  cache ??= import('./molecules.generated.json').then((m) => (m.default ?? m) as unknown as MoleculeFile);
  return cache;
}
