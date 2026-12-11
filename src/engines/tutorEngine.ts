/**
 * tutorEngine — Tutor local basado en REGLAS y búsqueda sobre contenido curado.
 * No es inteligencia artificial generativa. No da recomendaciones clínicas personalizadas.
 */
import { MONOGRAPHS } from '@/data/drugs/monographs';
import { GLOSSARY } from '@/data/academy/glossary';
import { LESSONS } from '@/data/academy/lessons';
import { QUESTIONS } from '@/data/questions/questions';
import { checkPair } from './interactionEngine';
import { search } from './searchEngine';
import { normalize } from '@/lib/text';
import { createRng } from '@/lib/rng';
import type { QuizQuestion } from '@/types';

export interface TutorLink { label: string; route: string }
export interface TutorReply {
  kind: 'seguridad' | 'definicion' | 'medicamento' | 'interaccion' | 'recomendacion' | 'guia' | 'ejercicio' | 'busqueda' | 'desconocido';
  text: string;
  links: TutorLink[];
  question?: QuizQuestion;
}

const PERSONAL = /\b(mi|mis|me|yo|tomo|tomar[eé]?|estoy tomando|mi (hijo|hija|mam[aá]|pap[aá]|esposa|esposo|abuel[oa]|beb[eé])|cu[aá]nto (debo|puedo|tengo)|puedo tomar|debo tomar|qu[eé] me recomiendas|me duele|tengo (dolor|fiebre|gripe|presi[oó]n))\b/;
const DOSE = /\b(dosis|mg|miligramos|pastillas?|tabletas?|cada cu[aá]nto)\b/;

function findDrugs(q: string) {
  const n = normalize(q);
  return MONOGRAPHS.filter((d) => {
    const names = [d.dci, d.inn, d.id.replace(/-/g, ' '), ...(d.keywords ?? [])].map(normalize);
    return names.some((x) => x.length > 3 && n.includes(x));
  });
}

export function tutorReply(input: string, ctx: { completedLessons: string[]; seed?: number } = { completedLessons: [] }): TutorReply {
  const q = normalize(input);
  if (!q) return { kind: 'desconocido', text: 'Escribe una pregunta sobre un concepto, un principio activo o una simulación.', links: [] };

  // 1. Filtro de seguridad: preguntas personales sobre tratamiento/dosis
  if (PERSONAL.test(q) && (DOSE.test(q) || /tomar|recomiend|puedo|debo/.test(q))) {
    return {
      kind: 'seguridad',
      text: 'No puedo dar recomendaciones sobre tratamientos o dosis para personas reales. PHARMAVERSE 3D es una herramienta educativa con casos ficticios. Consulta a tu médico o farmacéutico. Si es una urgencia, contacta a los servicios de emergencia. Por tu privacidad, evita escribir datos de salud reales en esta aplicación.',
      links: [{ label: 'Política de seguridad', route: '/configuracion' }],
    };
  }

  const drugs = findDrugs(q);

  // 2. Interacción entre dos principios activos
  if (drugs.length >= 2 && /interacc|junto|combinar|con /.test(q)) {
    const r = checkPair(drugs[0]!.id, drugs[1]!.id);
    const head = `${drugs[0]!.dci} + ${drugs[1]!.dci}: `;
    const text = r.status === 'documentada' ? `${head}interacción documentada en la base educativa (relevancia ${r.interaction!.relevance}). ${r.interaction!.summary} ${r.interaction!.explanation}` : `${head}${r.note}`;
    return { kind: 'interaccion', text, links: [{ label: 'Abrir el detective de interacciones', route: '/interacciones' }] };
  }

  // 3. Mecanismo / información de un principio activo
  if (drugs.length >= 1) {
    const d = drugs[0]!;
    const wantsMech = /mecanismo|como actua|c[oó]mo funciona|accion/.test(q);
    const text = wantsMech ? `Mecanismo de ${d.dci}: ${d.mechanism}` : `${d.dci} (${d.inn}). ${d.mechanism} Indicaciones generales: ${d.indications.join('; ')}.`;
    const links: TutorLink[] = [{ label: `Monografía de ${d.dci}`, route: `/atlas/${d.id}` }];
    if (d.moleculeId) links.push({ label: 'Ver estructura 3D', route: `/laboratorio-molecular?m=${d.moleculeId}` });
    return { kind: 'medicamento', text, links };
  }

  // 4. Definiciones del glosario
  const term = GLOSSARY.find((g) => [g.term, ...(g.aliases ?? [])].some((t) => q.includes(normalize(t))));
  if (term && /que es|qu[eé] significa|define|explica|concepto|significado|^[a-z0-9 ]{2,30}$/.test(q)) {
    return { kind: 'definicion', text: `${term.term}: ${term.definition}`, links: term.route ? [{ label: 'Ir a la simulación relacionada', route: term.route }] : [] };
  }

  // 5. Recomendación de lección
  if (/leccion|estudiar|aprender|recomienda|siguiente|empezar|por donde/.test(q)) {
    const next = LESSONS.find((l) => l.status === 'completo' && !ctx.completedLessons.includes(l.id)) ?? LESSONS[0]!;
    return { kind: 'recomendacion', text: `Te sugiero continuar con “${next.title}” (nivel ${next.level}, ~${next.minutes} min): ${next.summary}`, links: [{ label: 'Abrir lección', route: `/universidad/${next.id}` }] };
  }

  // 6. Guía de simulaciones
  const guides: [RegExp, string, string, string][] = [
    [/farmacocin|curva|auc|semivida|cmax/, 'En Farmacocinética elige la vía (IV u oral), ajusta dosis, Vd, CL, F y ka con los deslizadores y observa Cmax, Tmax, AUC y t½. Activa el escenario B para comparar.', '/farmacocinetica', 'Abrir Farmacocinética'],
    [/farmacodin|ec50|emax|hill|antagon|agonist/, 'En Farmacodinamia modifica EC50, Emax y n; añade un antagonista competitivo o no competitivo y compara curvas.', '/farmacodinamia', 'Abrir Farmacodinamia'],
    [/turno|receta|farmacia virtual|dispens|inventario|fefo/, 'En la Farmacia virtual pulsa “Iniciar turno”. Revisa cada receta, marca los problemas, decide y, si corresponde, elige producto y lote (FEFO).', '/farmacia', 'Abrir Farmacia virtual'],
    [/molecul|3d|atomo|enlace|grupo funcional/, 'En el Laboratorio molecular gira con el dedo o el ratón, amplía con pellizco/rueda y toca un átomo para ver sus datos. Activa los grupos funcionales para resaltarlos.', '/laboratorio-molecular', 'Abrir Laboratorio 3D'],
  ];
  for (const [re, text, route, label] of guides) if (re.test(q)) return { kind: 'guia', text, links: [{ label, route }] };

  // 7. Ejercicio
  if (/ejercicio|pregunta|practicar|quiz|examen/.test(q)) {
    const rng = createRng(ctx.seed ?? Date.now());
    const question = rng.pick(QUESTIONS.filter((x) => x.type === 'opcion-multiple'));
    return { kind: 'ejercicio', text: 'Aquí tienes un ejercicio. Responde y te explico la solución.', links: [{ label: 'Ir a Exámenes', route: '/examenes' }], question };
  }

  // 8. Búsqueda general
  const hits = search(input, 4);
  if (hits.length) {
    return { kind: 'busqueda', text: `Encontré estos contenidos relacionados con “${input}”:`, links: hits.map((h) => ({ label: `${h.title} — ${h.kind}`, route: h.route })) };
  }
  return { kind: 'desconocido', text: 'No encontré contenido sobre eso en la base curada. Prueba con un principio activo (p. ej., “mecanismo de omeprazol”), un concepto (“qué es la semivida”) o pide “un ejercicio”.', links: [] };
}
