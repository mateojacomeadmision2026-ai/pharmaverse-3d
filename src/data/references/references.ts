import type { Reference } from '@/types';

/**
 * Política editorial: solo se citan fuentes reales y públicamente identificables.
 * Los libros de texto se citan como obras de consulta general: no se reproduce su contenido.
 * La fecha `accessed` indica cuándo se registró la fuente en el proyecto.
 */
export const REFERENCES: Reference[] = [
  { id: 'dailymed', title: 'DailyMed — fichas técnicas de medicamentos (EE. UU.)', publisher: 'U.S. National Library of Medicine (NLM)', url: 'https://dailymed.nlm.nih.gov/dailymed/', kind: 'regulatoria', jurisdiction: 'EE. UU.', accessed: '2026-12-11', note: 'Información de productos autorizados en EE. UU.; no equivale a la autorización en Ecuador.' },
  { id: 'fda-drugs', title: 'Drugs@FDA', publisher: 'U.S. Food and Drug Administration', url: 'https://www.accessdata.fda.gov/scripts/cder/daf/', kind: 'regulatoria', jurisdiction: 'EE. UU.', accessed: '2026-12-11' },
  { id: 'ema', title: 'Medicines — European public assessment reports (EPAR)', publisher: 'European Medicines Agency', url: 'https://www.ema.europa.eu/en/medicines', kind: 'regulatoria', jurisdiction: 'UE', accessed: '2026-12-11' },
  { id: 'arcsa', title: 'Agencia Nacional de Regulación, Control y Vigilancia Sanitaria (ARCSA)', publisher: 'Gobierno del Ecuador', url: 'https://www.controlsanitario.gob.ec/', kind: 'regulatoria', jurisdiction: 'Ecuador', accessed: '2026-12-11', note: 'Referencia institucional. Los requisitos legales ecuatorianos deben verificarse en la normativa oficial vigente.' },
  { id: 'pubchem', title: 'PubChem', publisher: 'National Center for Biotechnology Information (NCBI)', url: 'https://pubchem.ncbi.nlm.nih.gov/', kind: 'base-de-datos', jurisdiction: 'internacional', accessed: '2026-12-11' },
  { id: 'who-atc', title: 'ATC/DDD Index', publisher: 'WHO Collaborating Centre for Drug Statistics Methodology', url: 'https://atcddd.fhi.no/atc_ddd_index/', kind: 'base-de-datos', jurisdiction: 'internacional', accessed: '2026-12-11' },
  { id: 'who-eml', title: 'WHO Model List of Essential Medicines', publisher: 'Organización Mundial de la Salud', url: 'https://www.who.int/groups/expert-committee-on-selection-and-use-of-essential-medicines/essential-medicines-lists', kind: 'guia', jurisdiction: 'internacional', accessed: '2026-12-11' },
  { id: 'ncbi-bookshelf', title: 'NCBI Bookshelf (incluye StatPearls)', publisher: 'National Center for Biotechnology Information', url: 'https://www.ncbi.nlm.nih.gov/books/', kind: 'libro', jurisdiction: 'internacional', accessed: '2026-12-11' },
  { id: 'goodman', title: 'Goodman & Gilman. Las bases farmacológicas de la terapéutica', publisher: 'McGraw-Hill', kind: 'libro', jurisdiction: 'internacional', note: 'Obra de consulta general. Contenido no reproducido.' },
  { id: 'katzung', title: 'Katzung. Farmacología básica y clínica', publisher: 'McGraw-Hill', kind: 'libro', jurisdiction: 'internacional', note: 'Obra de consulta general. Contenido no reproducido.' },
  { id: 'rang-dale', title: 'Rang y Dale. Farmacología', publisher: 'Elsevier', kind: 'libro', jurisdiction: 'internacional', note: 'Obra de consulta general. Contenido no reproducido.' },
  { id: 'rowland-tozer', title: 'Rowland & Tozer. Clinical Pharmacokinetics and Pharmacodynamics: Concepts and Applications', publisher: 'Wolters Kluwer', kind: 'libro', jurisdiction: 'internacional', note: 'Base de las ecuaciones monocompartimentales empleadas.' },
  { id: 'aulton', title: 'Aulton. Farmacia: la ciencia del diseño de las formas farmacéuticas', publisher: 'Elsevier', kind: 'libro', jurisdiction: 'internacional' },
  { id: 'martin', title: "Martin's Physical Pharmacy and Pharmaceutical Sciences", publisher: 'Wolters Kluwer', kind: 'libro', jurisdiction: 'internacional', note: 'Noyes–Whitney, Stokes, HLB, Arrhenius, Henderson–Hasselbalch.' },
  { id: 'naranjo-1981', title: 'Naranjo CA, et al. A method for estimating the probability of adverse drug reactions. Clin Pharmacol Ther. 1981;30(2):239-245.', publisher: 'Clinical Pharmacology & Therapeutics', url: 'https://pubmed.ncbi.nlm.nih.gov/7249508/', kind: 'articulo', jurisdiction: 'internacional' },
  { id: 'who-pv', title: 'The Importance of Pharmacovigilance — Safety Monitoring of Medicinal Products', publisher: 'Organización Mundial de la Salud', url: 'https://www.who.int/publications/i/item/10665-42493', kind: 'guia', jurisdiction: 'internacional' },
  { id: 'ich-q1a', title: 'ICH Q1A(R2) Stability Testing of New Drug Substances and Products', publisher: 'International Council for Harmonisation', url: 'https://www.ich.org/page/quality-guidelines', kind: 'guia', jurisdiction: 'internacional' },
  { id: 'ich-e6', title: 'ICH E6 Good Clinical Practice', publisher: 'International Council for Harmonisation', url: 'https://www.ich.org/page/efficacy-guidelines', kind: 'guia', jurisdiction: 'internacional' },
  { id: 'who-gmp', title: 'WHO good manufacturing practices for pharmaceutical products: main principles', publisher: 'Organización Mundial de la Salud', url: 'https://www.who.int/teams/health-product-and-policy-standards/standards-and-specifications/gmp', kind: 'guia', jurisdiction: 'internacional' },
  { id: 'fda-be-stats', title: 'FDA Guidance: Statistical Approaches to Establishing Bioequivalence', publisher: 'U.S. Food and Drug Administration', url: 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents', kind: 'guia', jurisdiction: 'EE. UU.', note: 'Criterio 80,00–125,00 % para el IC 90 % de la razón de medias geométricas.' },
  { id: 'beers-2023', title: 'American Geriatrics Society 2023 Updated AGS Beers Criteria for Potentially Inappropriate Medication Use in Older Adults', publisher: 'Journal of the American Geriatrics Society', url: 'https://pubmed.ncbi.nlm.nih.gov/37139824/', kind: 'articulo', jurisdiction: 'EE. UU.' },
  { id: 'cockcroft-gault', title: 'Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron. 1976;16(1):31-41.', publisher: 'Nephron', url: 'https://pubmed.ncbi.nlm.nih.gov/1244564/', kind: 'articulo', jurisdiction: 'internacional' },
  { id: 'openchemlib', title: 'OpenChemLib (Java/JavaScript cheminformatics library)', publisher: 'Idorsia Pharmaceuticals / Actelion (licencia BSD-3)', url: 'https://github.com/cheminfo/openchemlib-js', kind: 'software', jurisdiction: 'no aplica', note: 'Generación de coordenadas 3D, fórmulas, masas y descriptores calculados (cLogP, TPSA).' },
  { id: 'iupac-goldbook', title: 'IUPAC Compendium of Chemical Terminology (Gold Book)', publisher: 'IUPAC', url: 'https://goldbook.iupac.org/', kind: 'libro', jurisdiction: 'internacional' },
  { id: 'fda-ddi', title: 'FDA — Drug Development and Drug Interactions: Table of Substrates, Inhibitors and Inducers', publisher: 'U.S. Food and Drug Administration', url: 'https://www.fda.gov/drugs/drug-interactions-labeling/healthcare-professionals-fdas-examples-drugs-interact-cyp-enzymes-and-transporter-systems', kind: 'regulatoria', jurisdiction: 'EE. UU.' },
  { id: 'fda-opioid-benzo-2016', title: 'FDA Drug Safety Communication (2016): advertencias en recuadro por uso combinado de opioides y benzodiacepinas', publisher: 'U.S. Food and Drug Administration', url: 'https://www.fda.gov/drugs/drug-safety-and-availability', kind: 'regulatoria', jurisdiction: 'EE. UU.' },
  { id: 'ich-q9', title: 'ICH Q9 Quality Risk Management', publisher: 'International Council for Harmonisation', url: 'https://www.ich.org/page/quality-guidelines', kind: 'guia', jurisdiction: 'internacional' },
  { id: 'evans-pharmacognosy', title: 'Trease & Evans. Pharmacognosy', publisher: 'Elsevier', kind: 'libro', jurisdiction: 'internacional' },
];

export const REFERENCE_MAP = new Map(REFERENCES.map((r) => [r.id, r]));

export function dailyMedSearchUrl(inn: string) {
  return `https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=${encodeURIComponent(inn)}`;
}
export function pubChemUrl(inn: string) {
  return `https://pubchem.ncbi.nlm.nih.gov/compound/${encodeURIComponent(inn)}`;
}
export function atcUrl(code: string) {
  return `https://atcddd.fhi.no/atc_ddd_index/?code=${encodeURIComponent(code)}`;
}
