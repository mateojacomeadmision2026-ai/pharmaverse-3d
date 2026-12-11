import type { PharmacyProduct, StockBatch, StockLocation, VirtualPatient } from '@/types';
import { addDays } from '@/lib/format';
import { createRng } from '@/lib/rng';

/**
 * Catálogo de la farmacia virtual. TODOS los nombres comerciales, precios y costos son FICTICIOS
 * y no representan productos, precios ni requisitos legales reales (incluido Ecuador).
 */
const P = (p: PharmacyProduct) => p;
export const PRODUCTS: PharmacyProduct[] = [
  P({ id: 'p-parac-500', name: 'Termoliv 500', drugId: 'paracetamol', strength: '500 mg', form: 'Comprimidos', route: 'Oral', packSize: 20, storage: 'ambiente', cost: 1.1, price: 2.2, requiresPrescription: false }),
  P({ id: 'p-parac-susp', name: 'Termoliv Infantil', drugId: 'paracetamol', strength: '160 mg/5 mL', form: 'Suspensión oral', route: 'Oral', packSize: 1, storage: 'ambiente', cost: 1.9, price: 3.6, requiresPrescription: false }),
  P({ id: 'p-ibu-400', name: 'Dolofen 400', drugId: 'ibuprofeno', strength: '400 mg', form: 'Comprimidos', route: 'Oral', packSize: 20, storage: 'ambiente', cost: 1.3, price: 2.8, requiresPrescription: false }),
  P({ id: 'p-ibu-susp', name: 'Dolofen Pediátrico', drugId: 'ibuprofeno', strength: '100 mg/5 mL', form: 'Suspensión oral', route: 'Oral', packSize: 1, storage: 'ambiente', cost: 2.1, price: 4.1, requiresPrescription: false }),
  P({ id: 'p-npx-550', name: 'Naprolex 550', drugId: 'naproxeno', strength: '550 mg', form: 'Comprimidos', route: 'Oral', packSize: 10, storage: 'ambiente', cost: 1.8, price: 3.9, requiresPrescription: true }),
  P({ id: 'p-amox-500', name: 'Amoxibac 500', drugId: 'amoxicilina', strength: '500 mg', form: 'Cápsulas', route: 'Oral', packSize: 21, storage: 'ambiente', cost: 2.6, price: 5.4, requiresPrescription: true }),
  P({ id: 'p-amox-susp', name: 'Amoxibac Suspensión', drugId: 'amoxicilina', strength: '250 mg/5 mL', form: 'Polvo para suspensión oral', route: 'Oral', packSize: 1, storage: 'ambiente', cost: 2.9, price: 6.1, requiresPrescription: true }),
  P({ id: 'p-azi-500', name: 'Azitrox 500', drugId: 'azitromicina', strength: '500 mg', form: 'Comprimidos', route: 'Oral', packSize: 3, storage: 'ambiente', cost: 3.2, price: 7.5, requiresPrescription: true }),
  P({ id: 'p-cipro-500', name: 'Ciproquin 500', drugId: 'ciprofloxacino', strength: '500 mg', form: 'Comprimidos', route: 'Oral', packSize: 10, storage: 'ambiente', cost: 2.4, price: 5.9, requiresPrescription: true }),
  P({ id: 'p-clari-500', name: 'Claribac 500', drugId: 'claritromicina', strength: '500 mg', form: 'Comprimidos', route: 'Oral', packSize: 14, storage: 'ambiente', cost: 4.1, price: 9.2, requiresPrescription: true }),
  P({ id: 'p-enal-10', name: 'Enalvex 10', drugId: 'enalapril', strength: '10 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 1.5, price: 3.4, requiresPrescription: true }),
  P({ id: 'p-enal-20', name: 'Enalvex 20', drugId: 'enalapril', strength: '20 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 1.9, price: 4.2, requiresPrescription: true }),
  P({ id: 'p-los-50', name: 'Losarten 50', drugId: 'losartan', strength: '50 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 2.2, price: 5.1, requiresPrescription: true }),
  P({ id: 'p-aml-5', name: 'Vasoplin 5', drugId: 'amlodipino', strength: '5 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 1.4, price: 3.3, requiresPrescription: true }),
  P({ id: 'p-hctz-25', name: 'Diurazid 25', drugId: 'hidroclorotiazida', strength: '25 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 0.9, price: 2.1, requiresPrescription: true }),
  P({ id: 'p-furo-40', name: 'Furolix 40', drugId: 'furosemida', strength: '40 mg', form: 'Comprimidos', route: 'Oral', packSize: 20, storage: 'ambiente', cost: 1.0, price: 2.4, requiresPrescription: true }),
  P({ id: 'p-espiro-25', name: 'Aldospir 25', drugId: 'espironolactona', strength: '25 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 1.7, price: 3.9, requiresPrescription: true }),
  P({ id: 'p-meto-50', name: 'Betacard 50', drugId: 'metoprolol', strength: '50 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 1.6, price: 3.7, requiresPrescription: true }),
  P({ id: 'p-metf-850', name: 'Glucomet 850', drugId: 'metformina', strength: '850 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 1.2, price: 2.9, requiresPrescription: true }),
  P({ id: 'p-metf-500', name: 'Glucomet 500', drugId: 'metformina', strength: '500 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 1.0, price: 2.5, requiresPrescription: true }),
  P({ id: 'p-ins-r', name: 'Insulex R', drugId: 'insulina-humana', strength: '100 UI/mL', form: 'Solución inyectable (vial 10 mL)', route: 'Subcutánea', packSize: 1, storage: 'refrigeracion', cost: 8.5, price: 14.9, requiresPrescription: true }),
  P({ id: 'p-salb-inh', name: 'Bronquiflow', drugId: 'salbutamol', strength: '100 µg/dosis', form: 'Inhalador presurizado (200 dosis)', route: 'Inhalatoria', packSize: 1, storage: 'ambiente', cost: 3.1, price: 6.8, requiresPrescription: true }),
  P({ id: 'p-bude-inh', name: 'Budeair 200', drugId: 'budesonida', strength: '200 µg/dosis', form: 'Inhalador de polvo seco', route: 'Inhalatoria', packSize: 1, storage: 'ambiente', cost: 9.4, price: 17.5, requiresPrescription: true }),
  P({ id: 'p-lora-10', name: 'Alergil 10', drugId: 'loratadina', strength: '10 mg', form: 'Comprimidos', route: 'Oral', packSize: 10, storage: 'ambiente', cost: 0.8, price: 2.3, requiresPrescription: false }),
  P({ id: 'p-ceti-10', name: 'Histafree 10', drugId: 'cetirizina', strength: '10 mg', form: 'Comprimidos', route: 'Oral', packSize: 10, storage: 'ambiente', cost: 0.9, price: 2.4, requiresPrescription: false }),
  P({ id: 'p-omep-20', name: 'Gastroprot 20', drugId: 'omeprazol', strength: '20 mg', form: 'Cápsulas gastrorresistentes', route: 'Oral', packSize: 14, storage: 'ambiente', cost: 1.3, price: 3.2, requiresPrescription: true }),
  P({ id: 'p-atorva-20', name: 'Lipocor 20', drugId: 'atorvastatina', strength: '20 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 2.8, price: 6.5, requiresPrescription: true }),
  P({ id: 'p-simva-20', name: 'Simlip 20', drugId: 'simvastatina', strength: '20 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 1.9, price: 4.4, requiresPrescription: true }),
  P({ id: 'p-warf-5', name: 'Coagulin 5', drugId: 'warfarina', strength: '5 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'proteger-luz', cost: 2.0, price: 4.6, requiresPrescription: true }),
  P({ id: 'p-clop-75', name: 'Plaquetix 75', drugId: 'clopidogrel', strength: '75 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 3.0, price: 7.2, requiresPrescription: true }),
  P({ id: 'p-dig-025', name: 'Cardiotón 0,25', drugId: 'digoxina', strength: '0,25 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 1.8, price: 4.0, requiresPrescription: true }),
  P({ id: 'p-diaz-10', name: 'Calmaxil 10', drugId: 'diazepam', strength: '10 mg', form: 'Comprimidos', route: 'Oral', packSize: 20, storage: 'controlado', cost: 1.5, price: 3.8, requiresPrescription: true }),
  P({ id: 'p-sert-50', name: 'Serenat 50', drugId: 'sertralina', strength: '50 mg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'ambiente', cost: 3.4, price: 7.9, requiresPrescription: true }),
  P({ id: 'p-tram-50', name: 'Tramalix 50', drugId: 'tramadol', strength: '50 mg', form: 'Cápsulas', route: 'Oral', packSize: 20, storage: 'controlado', cost: 2.5, price: 5.6, requiresPrescription: true }),
  P({ id: 'p-levo-100', name: 'Tirolev 100', drugId: 'levotiroxina', strength: '100 µg', form: 'Comprimidos', route: 'Oral', packSize: 30, storage: 'proteger-luz', cost: 2.1, price: 4.8, requiresPrescription: true }),
  P({ id: 'p-pred-20', name: 'Predniflam 20', drugId: 'prednisona', strength: '20 mg', form: 'Comprimidos', route: 'Oral', packSize: 20, storage: 'ambiente', cost: 1.6, price: 3.6, requiresPrescription: true }),
  P({ id: 'p-enox-40', name: 'Trombex 40', drugId: 'enoxaparina', strength: '40 mg/0,4 mL', form: 'Jeringa precargada', route: 'Subcutánea', packSize: 2, storage: 'ambiente', cost: 6.5, price: 12.9, requiresPrescription: true }),
];

export const PRODUCT_MAP = new Map(PRODUCTS.map((p) => [p.id, p]));

export const STORAGE_LABELS: Record<PharmacyProduct['storage'], string> = {
  ambiente: 'Temperatura ambiente (< 30 °C)',
  refrigeracion: 'Refrigeración 2–8 °C',
  'proteger-luz': 'Proteger de la luz',
  controlado: 'Armario de medicamentos controlados',
};

export const LOCATION_LABELS: Record<StockLocation, string> = {
  estanteria: 'Estantería',
  almacen: 'Almacén',
  refrigerador: 'Refrigerador',
  cuarentena: 'Cuarentena',
  mostrador: 'Mostrador',
};

/** Ubicación correcta por condición de conservación. */
export function expectedLocation(p: PharmacyProduct): StockLocation[] {
  if (p.storage === 'refrigeracion') return ['refrigerador'];
  if (p.storage === 'controlado') return ['almacen'];
  return ['estanteria', 'almacen'];
}

/** Inventario inicial determinista relativo a la fecha de simulación. */
export function seedBatches(today: string, seed = 2026): StockBatch[] {
  const rng = createRng(seed);
  const out: StockBatch[] = [];
  PRODUCTS.forEach((p, idx) => {
    const n = 2 + (idx % 2);
    for (let k = 0; k < n; k++) {
      const lot = `${p.id.replace('p-', '').replace(/[^a-z0-9]/gi, '').slice(0, 4).toUpperCase()}${String(rng.int(100, 999))}${String.fromCharCode(65 + k)}`;
      // k=0 → caducidad más próxima; algunos productos con lote vencido para ejercitar la detección
      const offset = k === 0 ? (idx % 7 === 3 ? -12 : rng.int(25, 110)) : rng.int(180, 720);
      let location: StockLocation = p.storage === 'refrigeracion' ? 'refrigerador' : p.storage === 'controlado' ? 'almacen' : k === n - 1 ? 'almacen' : 'estanteria';
      // Error de conservación sembrado: un lote de insulina fuera del refrigerador
      if (p.storage === 'refrigeracion' && k === 1) location = 'estanteria';
      out.push({
        id: `b-${p.id}-${lot}`,
        productId: p.id,
        lot,
        expiry: addDays(today, offset),
        quantity: rng.int(4, 18),
        location,
        receivedAt: addDays(today, -rng.int(20, 200)),
      });
    }
  });
  return out;
}

// ─────────────────────────── Pacientes ficticios ───────────────────────────
export const PATIENTS: VirtualPatient[] = [
  { id: 'pt-01', name: 'Rosa Elena Quishpe (ficticia)', age: 68, sex: 'F', weightKg: 62, allergies: ['Penicilinas'], conditions: ['Hipertensión arterial', 'Diabetes tipo 2'], currentMedications: ['enalapril', 'metformina'] },
  { id: 'pt-02', name: 'Marco Antonio Vera (ficticio)', age: 45, sex: 'M', weightKg: 84, allergies: [], conditions: ['Faringitis aguda'], currentMedications: [] },
  { id: 'pt-03', name: 'Lucía Fernanda Paredes (ficticia)', age: 32, sex: 'F', weightKg: 58, allergies: ['AINE (broncoespasmo)'], conditions: ['Asma'], currentMedications: ['salbutamol', 'budesonida'] },
  { id: 'pt-04', name: 'Jorge Luis Cevallos (ficticio)', age: 74, sex: 'M', weightKg: 70, allergies: [], conditions: ['Fibrilación auricular', 'Insuficiencia cardíaca'], currentMedications: ['warfarina', 'digoxina', 'furosemida'] },
  { id: 'pt-05', name: 'Valentina Mora (ficticia), 6 años', age: 6, sex: 'F', weightKg: 21, allergies: [], conditions: ['Otitis media aguda'], currentMedications: [] },
  { id: 'pt-06', name: 'Andrés Salazar (ficticio)', age: 55, sex: 'M', weightKg: 92, allergies: ['Sulfonamidas'], conditions: ['Dislipidemia', 'Cardiopatía isquémica'], currentMedications: ['clopidogrel', 'atorvastatina', 'acido-acetilsalicilico'] },
  { id: 'pt-07', name: 'Gabriela Torres (ficticia)', age: 41, sex: 'F', weightKg: 66, allergies: [], conditions: ['Depresión'], currentMedications: ['fluoxetina'] },
  { id: 'pt-08', name: 'Héctor Guamán (ficticio)', age: 63, sex: 'M', weightKg: 78, allergies: [], conditions: ['Hipertensión', 'Insuficiencia cardíaca'], currentMedications: ['enalapril', 'metoprolol'] },
  { id: 'pt-09', name: 'Carmen Ruiz (ficticia)', age: 59, sex: 'F', weightKg: 71, allergies: [], conditions: ['Hipotiroidismo', 'Reflujo gastroesofágico'], currentMedications: ['levotiroxina'] },
  { id: 'pt-10', name: 'Diego Andrade (ficticio)', age: 29, sex: 'M', weightKg: 75, allergies: [], conditions: ['Rinitis alérgica'], currentMedications: [] },
  { id: 'pt-11', name: 'Mercedes Chávez (ficticia)', age: 81, sex: 'F', weightKg: 54, allergies: [], conditions: ['Insomnio', 'Dolor crónico'], currentMedications: ['tramadol'] },
  { id: 'pt-12', name: 'Pablo Ortiz (ficticio)', age: 52, sex: 'M', weightKg: 88, allergies: [], conditions: ['Dislipidemia', 'Bronquitis aguda'], currentMedications: ['simvastatina'] },
  { id: 'pt-13', name: 'Ana Belén Zambrano (ficticia)', age: 36, sex: 'F', weightKg: 60, allergies: ['Macrólidos'], conditions: ['Diabetes tipo 1'], currentMedications: ['insulina-humana'] },
  { id: 'pt-14', name: 'Ricardo Pazmiño (ficticio)', age: 47, sex: 'M', weightKg: 80, allergies: [], conditions: ['Cistitis complicada'], currentMedications: [] },
];
export const PATIENT_MAP = new Map(PATIENTS.map((p) => [p.id, p]));

/** Grupos de alergia → principios activos con reactividad (simplificado, educativo). */
export const ALLERGY_GROUPS: Record<string, string[]> = {
  Penicilinas: ['amoxicilina'],
  'AINE (broncoespasmo)': ['ibuprofeno', 'naproxeno', 'diclofenaco', 'acido-acetilsalicilico'],
  Sulfonamidas: ['hidroclorotiazida', 'furosemida'],
  Macrólidos: ['azitromicina', 'claritromicina'],
  Quinolonas: ['ciprofloxacino'],
};
