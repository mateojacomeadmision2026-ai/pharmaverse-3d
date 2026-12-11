/**
 * searchEngine — Índice local sobre contenido curado (atlas, lecciones, glosario, casos, secciones).
 * No envía consultas a servicios externos.
 */
import { MONOGRAPHS } from '@/data/drugs/monographs';
import { CATEGORY_LABELS, FAMILY_MAP } from '@/data/drugs/families';
import { LESSONS } from '@/data/academy/lessons';
import { GLOSSARY } from '@/data/academy/glossary';
import { CASES } from '@/data/cases/cases';
import { NAV_ITEMS } from '@/app/navigation';
import { normalize, tokens, levenshtein } from '@/lib/text';

export type SearchKind = 'medicamento' | 'leccion' | 'concepto' | 'caso' | 'seccion';

export interface SearchDoc {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  route: string;
  text: string;
  titleNorm: string;
}

let INDEX: SearchDoc[] | null = null;

export function buildIndex(): SearchDoc[] {
  if (INDEX) return INDEX;
  const docs: Omit<SearchDoc, 'titleNorm'>[] = [];
  for (const d of MONOGRAPHS) {
    docs.push({ id: `drug:${d.id}`, kind: 'medicamento', title: d.dci, subtitle: `${FAMILY_MAP.get(d.familyId)?.name ?? ''} · ${CATEGORY_LABELS[d.category]}`, route: `/atlas/${d.id}`, text: normalize([d.dci, d.inn, d.mechanism, d.targets.join(' '), d.indications.join(' '), (d.keywords ?? []).join(' '), d.atc?.join(' ') ?? '', FAMILY_MAP.get(d.familyId)?.name ?? ''].join(' ')) });
  }
  for (const l of LESSONS) docs.push({ id: `lesson:${l.id}`, kind: 'leccion', title: l.title, subtitle: `Nivel ${l.level} · ${l.summary}`, route: `/universidad/${l.id}`, text: normalize([l.title, l.summary, l.keyConcepts.map((k) => k.term).join(' '), l.objectives.join(' ')].join(' ')) });
  for (const g of GLOSSARY) docs.push({ id: `term:${g.term}`, kind: 'concepto', title: g.term, subtitle: g.definition, route: g.route ?? '/biblioteca', text: normalize([g.term, (g.aliases ?? []).join(' '), g.definition].join(' ')) });
  for (const c of CASES) docs.push({ id: `case:${c.id}`, kind: 'caso', title: c.title, subtitle: `${c.specialty} · Nivel ${c.level}`, route: `/casos/${c.id}`, text: normalize([c.title, c.specialty, c.objective].join(' ')) });
  for (const n of NAV_ITEMS) docs.push({ id: `nav:${n.path}`, kind: 'seccion', title: n.label, subtitle: n.description, route: n.path, text: normalize([n.label, n.description, (n.keywords ?? []).join(' ')].join(' ')) });
  INDEX = docs.map((d) => ({ ...d, titleNorm: normalize(d.title) }));
  return INDEX;
}

export interface SearchHit extends SearchDoc { score: number }

export function search(query: string, limit = 20, kinds?: SearchKind[]): SearchHit[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  const qt = tokens(q);
  const hits: SearchHit[] = [];
  for (const d of buildIndex()) {
    if (kinds && !kinds.includes(d.kind)) continue;
    let score = 0;
    if (d.titleNorm === q) score += 100;
    else if (d.titleNorm.startsWith(q)) score += 60;
    else if (d.titleNorm.includes(q)) score += 40;
    const words = d.text.split(' ');
    for (const t of qt) {
      if (d.titleNorm.split(' ').some((w) => w.startsWith(t))) score += 15;
      if (words.some((w) => w.startsWith(t))) score += 6;
      else if (t.length >= 5 && words.some((w) => w.length >= 4 && levenshtein(w.slice(0, t.length + 1), t, 2) <= 2)) score += 3;
    }
    if (score > 0) hits.push({ ...d, score: score + (d.kind === 'medicamento' ? 2 : d.kind === 'seccion' ? 1 : 0) });
  }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, limit);
}
