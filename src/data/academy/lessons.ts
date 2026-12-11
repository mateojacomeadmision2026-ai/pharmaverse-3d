import type { LearningModule } from '@/types';

/**
 * Universidad virtual: ruta educativa propia en 4 niveles. NO equivale a títulos académicos acreditados.
 * status 'completo' = lección redactada con todas sus partes; 'en-desarrollo' = objetivos, conceptos y simulación
 * vinculados, con teoría ampliada pendiente.
 */
const L = (m: LearningModule) => m;

export const LESSONS: LearningModule[] = [
  // ═══════════════════════ NIVEL 1 — FUNDAMENTOS ═══════════════════════
  L({
    id: 'intro-farmacia', level: 1, title: 'Introducción a la farmacia', minutes: 15, status: 'completo', quizModuleId: 'farmacia-comunitaria',
    summary: 'Qué hace un químico farmacéutico, ámbitos profesionales y el concepto de uso seguro del medicamento.',
    objectives: ['Describir los ámbitos de ejercicio farmacéutico', 'Distinguir medicamento, principio activo, excipiente y forma farmacéutica', 'Explicar el ciclo de vida del medicamento'],
    sections: [
      { heading: 'La profesión farmacéutica', body: 'El químico farmacéutico participa en todo el ciclo de vida del medicamento: investigación, desarrollo, fabricación, control de calidad, distribución, dispensación, seguimiento farmacoterapéutico y farmacovigilancia. Sus ámbitos incluyen la farmacia comunitaria, la farmacia hospitalaria, la industria, los laboratorios de análisis, la regulación sanitaria y la docencia.' },
      { heading: 'Conceptos básicos', body: 'El principio activo es la sustancia responsable del efecto farmacológico. Los excipientes son componentes sin acción terapéutica buscada que permiten fabricar, conservar y administrar el medicamento. La forma farmacéutica (comprimido, solución, crema…) es la disposición final que facilita la administración por una vía concreta. El medicamento es el producto completo, con su envase, información y autorización sanitaria.' },
      { heading: 'Uso seguro', body: 'Un medicamento eficaz puede causar daño si se usa mal. Los errores de medicación (selección, dispensación, administración), las interacciones y las reacciones adversas son prevenibles en gran parte mediante la revisión sistemática de la prescripción, la educación del paciente y la notificación de problemas.' },
    ],
    keyConcepts: [
      { term: 'Principio activo', definition: 'Sustancia responsable de la actividad farmacológica.' },
      { term: 'Excipiente', definition: 'Componente distinto del principio activo, con función tecnológica.' },
      { term: 'Forma farmacéutica', definition: 'Disposición del medicamento para su administración (comprimido, jarabe, crema…).' },
      { term: 'Dispensación', definition: 'Acto profesional de entrega del medicamento con información para su uso correcto.' },
    ],
    simulationRoute: '/farmacia', simulationLabel: 'Abrir la farmacia virtual', referenceIds: ['who-eml', 'arcsa'],
  }),
  L({
    id: 'biologia-celular', level: 1, title: 'Biología celular para farmacia', minutes: 15, status: 'completo', quizModuleId: 'fisiologia',
    summary: 'Membranas, receptores y transporte: dónde actúan los fármacos.',
    objectives: ['Describir la estructura de la membrana plasmática', 'Diferenciar los mecanismos de transporte a través de membranas', 'Identificar los principales tipos de dianas farmacológicas'],
    sections: [
      { heading: 'La membrana como barrera', body: 'La bicapa lipídica limita el paso de moléculas polares e ionizadas. Por eso, la difusión pasiva favorece a moléculas pequeñas, lipófilas y no ionizadas; este principio explica por qué el pH y el pKa influyen en la absorción.' },
      { heading: 'Transporte', body: 'Además de la difusión pasiva existen difusión facilitada (por gradiente, con proteína), transporte activo primario (consume ATP, como la Na⁺/K⁺-ATPasa) y secundario (acoplado a otro gradiente), y endocitosis. Transportadores como la glicoproteína P (P-gp) pueden expulsar fármacos y ser fuente de interacciones.' },
      { heading: 'Dianas farmacológicas', body: 'Los fármacos actúan sobre receptores (acoplados a proteína G, canales iónicos, receptores con actividad enzimática y receptores nucleares), enzimas, transportadores y canales iónicos. Conocer la diana permite predecir efectos y efectos adversos.' },
    ],
    keyConcepts: [
      { term: 'Difusión pasiva', definition: 'Paso a favor de gradiente sin gasto de energía; favorece moléculas lipófilas no ionizadas.' },
      { term: 'Transporte activo', definition: 'Movimiento contra gradiente con gasto energético.' },
      { term: 'Glicoproteína P', definition: 'Transportador de eflujo que limita la absorción y distribución de algunos fármacos.' },
      { term: 'Receptor', definition: 'Macromolécula que reconoce un ligando y desencadena una respuesta.' },
    ],
    simulationRoute: '/farmacodinamia', simulationLabel: 'Ver curvas fármaco-receptor', referenceIds: ['rang-dale', 'goodman'],
  }),
  L({
    id: 'quimica-general', level: 1, title: 'Química general aplicada', minutes: 20, status: 'completo', quizModuleId: 'fundamentos-quimica',
    summary: 'Mol, concentración, ácidos y bases, y pH en contextos farmacéuticos.',
    objectives: ['Calcular cantidades en moles y concentraciones molares', 'Aplicar el concepto de pH y pKa', 'Relacionar ionización y solubilidad'],
    sections: [
      { heading: 'Mol y concentración', body: 'Un mol contiene 6,022 × 10²³ entidades. La masa molar (g/mol) permite convertir entre masa y cantidad de sustancia: n = m/PM. La molaridad (mol/L) expresa la cantidad de soluto por litro de solución.' },
      { heading: 'Ácidos, bases y pH', body: 'pH = −log[H₃O⁺]. Un ácido débil HA se disocia parcialmente; su fuerza se describe por el pKa. Cuando pH = pKa, la mitad de las moléculas está ionizada. La ecuación de Henderson–Hasselbalch relaciona pH, pKa y la proporción de formas ionizada y no ionizada.' },
      { heading: 'Implicaciones farmacéuticas', body: 'La forma no ionizada atraviesa membranas con más facilidad; la ionizada suele ser más soluble en agua. Este compromiso entre solubilidad y permeabilidad orienta el diseño de sales, formulaciones y la interpretación de la absorción.' },
    ],
    keyConcepts: [
      { term: 'pKa', definition: 'pH al cual las formas ionizada y no ionizada están en igual proporción.' },
      { term: 'Molaridad', definition: 'Moles de soluto por litro de solución (mol/L).' },
      { term: 'Henderson–Hasselbalch', definition: 'pH = pKa + log([A⁻]/[HA]) para un ácido débil.' },
    ],
    simulationRoute: '/quimica', simulationLabel: 'Laboratorio de ionización', referenceIds: ['martin', 'iupac-goldbook'],
  }),
  L({
    id: 'quimica-organica', level: 1, title: 'Química orgánica y grupos funcionales', minutes: 20, status: 'completo', quizModuleId: 'quimica-farmaceutica',
    summary: 'Grupos funcionales de los fármacos y cómo condicionan sus propiedades.',
    objectives: ['Reconocer grupos funcionales en estructuras de fármacos', 'Relacionar grupos funcionales con acidez, basicidad y polaridad', 'Introducir la estereoquímica'],
    sections: [
      { heading: 'Grupos funcionales frecuentes', body: 'Ácidos carboxílicos (ibuprofeno, AAS), ésteres (AAS, clopidogrel), amidas (paracetamol, lidocaína), aminas (salbutamol, propranolol), fenoles (paracetamol, morfina), sulfonamidas (furosemida, hidroclorotiazida) y heterociclos aromáticos (omeprazol, cafeína). Cada grupo aporta polaridad, capacidad de formar enlaces de hidrógeno y comportamiento ácido-base.' },
      { heading: 'Reactividad y estabilidad', body: 'Los ésteres y amidas pueden hidrolizarse; el AAS se hidroliza a ácido salicílico en presencia de humedad. Los fenoles y tioles pueden oxidarse. Estas reacciones explican requisitos de conservación y la elección de excipientes.' },
      { heading: 'Estereoquímica', body: 'Un carbono unido a cuatro sustituyentes distintos es un estereocentro. Los enantiómeros (R/S según las reglas de Cahn-Ingold-Prelog) pueden diferir en actividad: el naproxeno se usa como enantiómero S; la adrenalina natural es R.' },
    ],
    keyConcepts: [
      { term: 'Grupo funcional', definition: 'Agrupación de átomos con reactividad característica.' },
      { term: 'Estereocentro', definition: 'Átomo con cuatro sustituyentes diferentes que genera estereoisomería.' },
      { term: 'Enantiómeros', definition: 'Imágenes especulares no superponibles.' },
    ],
    simulationRoute: '/laboratorio-molecular', simulationLabel: 'Explorar grupos funcionales en 3D', referenceIds: ['iupac-goldbook', 'openchemlib'],
  }),
  L({
    id: 'anatomia', level: 1, title: 'Anatomía básica para farmacia', minutes: 15, status: 'completo', quizModuleId: 'fisiologia',
    summary: 'Órganos relevantes para la absorción, distribución y eliminación de medicamentos.',
    objectives: ['Ubicar los órganos implicados en el ADME', 'Relacionar vías de administración con estructuras anatómicas'],
    sections: [
      { heading: 'Tracto gastrointestinal', body: 'El intestino delgado, por su enorme superficie (vellosidades y microvellosidades), es el principal sitio de absorción oral. La sangre de la vena porta pasa por el hígado antes de llegar a la circulación sistémica: es el origen del efecto de primer paso.' },
      { heading: 'Hígado y riñón', body: 'El hígado concentra la mayor parte del metabolismo de fármacos. El riñón, a través del glomérulo y el túbulo, elimina fármacos y metabolitos polares; su función disminuye con la edad y en la enfermedad renal.' },
      { heading: 'Vías de administración', body: 'Intravenosa (sin fase de absorción), intramuscular y subcutánea (absorción desde tejido), inhalatoria (pulmones, efecto local rápido), tópica y transdérmica (piel), rectal y sublingual (evitan parcialmente el primer paso).' },
    ],
    keyConcepts: [
      { term: 'Efecto de primer paso', definition: 'Pérdida de fármaco por metabolismo intestinal/hepático antes de llegar a la circulación sistémica.' },
      { term: 'Vena porta', definition: 'Vaso que lleva sangre del intestino al hígado.' },
    ],
    simulationRoute: '/farmacocinetica', simulationLabel: 'Comparar vía IV y oral', referenceIds: ['ncbi-bookshelf'],
  }),
  L({
    id: 'fisiologia', level: 1, title: 'Fisiología para farmacología', minutes: 20, status: 'completo', quizModuleId: 'fisiologia',
    summary: 'Sistema nervioso autónomo, regulación cardiovascular y renal: base de la farmacología por sistemas.',
    objectives: ['Describir el sistema nervioso autónomo y sus receptores', 'Explicar el sistema renina-angiotensina-aldosterona', 'Relacionar fisiología renal con diuréticos'],
    sections: [
      { heading: 'Sistema nervioso autónomo', body: 'El simpático usa noradrenalina sobre receptores α y β; el parasimpático, acetilcolina sobre receptores muscarínicos. β1 predomina en el corazón (frecuencia y contractilidad), β2 en bronquios y vasos de músculo esquelético (relajación). Por eso un betabloqueante no selectivo puede causar broncoespasmo.' },
      { heading: 'Sistema renina-angiotensina-aldosterona', body: 'La renina convierte angiotensinógeno en angiotensina I; la ECA la transforma en angiotensina II, vasoconstrictora y estimulante de la aldosterona, que retiene sodio y excreta potasio. IECA, ARA-II y antagonistas mineralocorticoides actúan en distintos puntos del eje.' },
      { heading: 'La nefrona', body: 'El túbulo proximal reabsorbe la mayor parte del sodio; el asa de Henle (NKCC2) es el sitio de los diuréticos de asa; el túbulo distal (NCC) el de las tiazidas; el colector, el de la aldosterona y los ahorradores de potasio.' },
    ],
    keyConcepts: [
      { term: 'Receptor β1', definition: 'Predomina en el corazón; su estimulación aumenta frecuencia y contractilidad.' },
      { term: 'Receptor β2', definition: 'Media la relajación del músculo liso bronquial.' },
      { term: 'Aldosterona', definition: 'Mineralocorticoide que retiene sodio y excreta potasio en el túbulo colector.' },
    ],
    simulationRoute: '/atlas', simulationLabel: 'Consultar antihipertensivos en el atlas', referenceIds: ['rang-dale', 'katzung'],
  }),
  L({
    id: 'matematicas', level: 1, title: 'Matemáticas para ciencias farmacéuticas', minutes: 20, status: 'completo', quizModuleId: 'calculos',
    summary: 'Exponenciales, logaritmos, proporciones y análisis dimensional.',
    objectives: ['Usar exponenciales y logaritmos naturales', 'Aplicar análisis dimensional', 'Interpretar gráficas semilogarítmicas'],
    sections: [
      { heading: 'Exponenciales y logaritmos', body: 'Muchos procesos farmacocinéticos siguen cinética de primer orden: C(t) = C₀·e^(−k·t). Al aplicar ln: ln C = ln C₀ − k·t, una recta de pendiente −k. Por eso la fase de eliminación se ve lineal en escala semilogarítmica.' },
      { heading: 'Análisis dimensional', body: 'Toda ecuación debe ser homogénea en unidades. Por ejemplo, CL = ke·Vd tiene unidades (1/h)·L = L/h. Verificar unidades detecta la mayoría de los errores de cálculo.' },
      { heading: 'Proporciones y porcentajes', body: 'Un 5 % p/v significa 5 g de soluto en 100 mL de solución. Las proporciones directas permiten escalar preparaciones y convertir unidades.' },
    ],
    keyConcepts: [
      { term: 'Primer orden', definition: 'La velocidad del proceso es proporcional a la cantidad presente.' },
      { term: 'Análisis dimensional', definition: 'Verificación de la coherencia de unidades en una ecuación.' },
    ],
    simulationRoute: '/calculos', simulationLabel: 'Practicar cálculos', referenceIds: ['rowland-tozer'],
  }),
  L({
    id: 'bioquimica-basica', level: 1, title: 'Bioquímica básica', minutes: 15, status: 'completo', quizModuleId: 'farmacologia-general',
    summary: 'Enzimas, cinética enzimática y metabolismo de fármacos.',
    objectives: ['Describir la cinética de Michaelis–Menten', 'Diferenciar inhibición enzimática competitiva y no competitiva', 'Introducir las reacciones de fase I y II'],
    sections: [
      { heading: 'Enzimas', body: 'Las enzimas aceleran reacciones al reducir la energía de activación. La velocidad v = Vmax·[S]/(Km + [S]) describe la saturación: a concentraciones bajas de sustrato la velocidad es casi proporcional a [S]; a concentraciones altas se aproxima a Vmax.' },
      { heading: 'Inhibición', body: 'Un inhibidor competitivo aumenta el Km aparente sin cambiar Vmax; uno no competitivo reduce Vmax. Muchos fármacos son inhibidores enzimáticos (IECA, estatinas, AINE) y muchas interacciones se deben a la inhibición de enzimas metabolizadoras (CYP).' },
      { heading: 'Metabolismo de fármacos', body: 'La fase I (oxidación, reducción, hidrólisis; p. ej., citocromos P450) introduce o expone grupos funcionales. La fase II (conjugación con ácido glucurónico, sulfato, glutatión) aumenta la polaridad y facilita la excreción.' },
    ],
    keyConcepts: [
      { term: 'Km', definition: 'Concentración de sustrato a la que la velocidad es la mitad de Vmax.' },
      { term: 'CYP450', definition: 'Familia de enzimas oxidativas responsables de gran parte del metabolismo de fase I.' },
      { term: 'Conjugación', definition: 'Unión del fármaco a moléculas endógenas polares (fase II).' },
    ],
    simulationRoute: '/toxicologia', simulationLabel: 'Ver saturación metabólica', referenceIds: ['goodman'],
  }),

  // ═══════════════════════ NIVEL 2 — CIENCIAS FARMACÉUTICAS ═══════════════════════
  L({
    id: 'farmacologia-general', level: 2, title: 'Farmacología general', minutes: 25, status: 'completo', quizModuleId: 'farmacologia-general',
    summary: 'Farmacocinética y farmacodinamia: lo que el cuerpo hace al fármaco y lo que el fármaco hace al cuerpo.',
    objectives: ['Definir los procesos ADME', 'Explicar afinidad, eficacia y potencia', 'Interpretar parámetros farmacocinéticos básicos'],
    sections: [
      { heading: 'ADME', body: 'Absorción (paso al torrente circulatorio), Distribución (reparto en tejidos, condicionado por unión a proteínas y lipofilia), Metabolismo (biotransformación, principalmente hepática) y Excreción (renal, biliar). La biodisponibilidad (F) es la fracción de la dosis que llega inalterada a la circulación sistémica.' },
      { heading: 'Parámetros clave', body: 'El volumen aparente de distribución (Vd) relaciona cantidad en el organismo y concentración plasmática; no es un volumen anatómico. El aclaramiento (CL) es el volumen de plasma depurado por unidad de tiempo. La semivida depende de ambos: t½ = 0,693·Vd/CL.' },
      { heading: 'Farmacodinamia', body: 'La afinidad es la capacidad de unirse al receptor; la eficacia (actividad intrínseca), la capacidad de activarlo una vez unido. La potencia se refleja en la EC50: cuanto menor, más potente. Agonistas completos alcanzan el efecto máximo del sistema; los parciales no, aun ocupando todos los receptores.' },
    ],
    keyConcepts: [
      { term: 'Biodisponibilidad (F)', definition: 'Fracción de la dosis que alcanza la circulación sistémica inalterada.' },
      { term: 'Volumen de distribución', definition: 'Constante de proporcionalidad entre cantidad en el cuerpo y concentración plasmática.' },
      { term: 'Aclaramiento', definition: 'Volumen de plasma depurado del fármaco por unidad de tiempo.' },
      { term: 'EC50', definition: 'Concentración que produce el 50 % del efecto máximo.' },
    ],
    simulationRoute: '/farmacocinetica', simulationLabel: 'Simulador farmacocinético', referenceIds: ['rowland-tozer', 'goodman', 'katzung'],
  }),
  L({
    id: 'farmacotecnia', level: 2, title: 'Farmacotecnia', minutes: 25, status: 'completo', quizModuleId: 'farmacotecnia',
    summary: 'Diseño de formas farmacéuticas y función de los excipientes.',
    objectives: ['Clasificar las formas farmacéuticas', 'Explicar la función de cada tipo de excipiente', 'Aplicar las ecuaciones de Noyes–Whitney y Stokes conceptualmente'],
    sections: [
      { heading: 'Formas sólidas', body: 'Los comprimidos requieren diluyentes (volumen), aglutinantes (cohesión), desintegrantes (ruptura en el medio), lubricantes y deslizantes (procesabilidad). La disolución depende del área superficial, la solubilidad y el grosor de la capa de difusión (Noyes–Whitney).' },
      { heading: 'Formas líquidas', body: 'Las soluciones son monofásicas. Las suspensiones dispersan partículas sólidas; la ley de Stokes indica que la velocidad de sedimentación aumenta con el cuadrado del radio y la diferencia de densidades, y disminuye con la viscosidad. Las emulsiones requieren tensioactivos con un HLB adecuado.' },
      { heading: 'Formas semisólidas y liberación modificada', body: 'Cremas (emulsiones), geles (redes poliméricas) y ungüentos (bases oleosas) se diferencian por su composición y uso. Las formas de liberación modificada (prolongada, retardada, gastrorresistente) controlan dónde y cuándo se libera el fármaco.' },
    ],
    keyConcepts: [
      { term: 'Desintegrante', definition: 'Excipiente que promueve la ruptura del comprimido en contacto con el medio.' },
      { term: 'Lubricante', definition: 'Reduce la fricción durante la compresión y la expulsión.' },
      { term: 'HLB', definition: 'Balance hidrófilo-lipófilo de un tensioactivo.' },
      { term: 'Ley de Stokes', definition: 'v = 2r²(ρp − ρf)g/9η, velocidad de sedimentación de una partícula.' },
    ],
    simulationRoute: '/farmacotecnia', simulationLabel: 'Formulation Studio', referenceIds: ['aulton', 'martin'],
  }),
  L({
    id: 'calculos-farmaceuticos', level: 2, title: 'Cálculos farmacéuticos', minutes: 25, status: 'completo', quizModuleId: 'calculos',
    summary: 'Concentraciones, diluciones, conversión de unidades y parámetros farmacocinéticos.',
    objectives: ['Resolver diluciones con C1V1 = C2V2', 'Convertir entre unidades de concentración', 'Calcular semivida, ke, CL y Vd con valores académicos'],
    sections: [
      { heading: 'Concentraciones', body: 'Porcentaje p/v (g/100 mL), p/p (g/100 g), v/v (mL/100 mL), molaridad (mol/L) y unidades de masa por volumen (mg/mL). 1 mg/mL = 1 g/L = 1000 µg/mL.' },
      { heading: 'Diluciones', body: 'Al diluir, la cantidad de soluto se conserva: C1·V1 = C2·V2. Una dilución nunca puede aumentar la concentración: si el resultado lo indica, hay un error de planteamiento.' },
      { heading: 'Parámetros farmacocinéticos', body: 'ke = ln2/t½; CL = ke·Vd; Vd = D/C₀ (bolo IV); AUC₀–∞ = F·D/CL. Todas estas relaciones se cumplen en el modelo monocompartimental lineal.' },
    ],
    keyConcepts: [
      { term: 'C1V1 = C2V2', definition: 'Conservación de la cantidad de soluto en una dilución.' },
      { term: '% p/v', definition: 'Gramos de soluto en 100 mL de solución.' },
    ],
    simulationRoute: '/calculos', simulationLabel: 'Calculadoras con pasos', referenceIds: ['rowland-tozer'],
  }),
  L({
    id: 'quimica-analitica', level: 2, title: 'Química analítica', minutes: 20, status: 'completo', quizModuleId: 'quimica-farmaceutica',
    summary: 'Espectrofotometría, cromatografía y validación de métodos.',
    objectives: ['Aplicar la ley de Beer–Lambert', 'Interpretar un cromatograma (tR, k, Rs)', 'Construir una curva de calibración'],
    sections: [
      { heading: 'Espectrofotometría', body: 'La absorbancia A = ε·b·c es lineal con la concentración en un rango. Una curva de calibración (A frente a c) permite cuantificar muestras desconocidas; el coeficiente de determinación R² evalúa la linealidad.' },
      { heading: 'Cromatografía', body: 'El tiempo de retención (tR) identifica compuestos en condiciones definidas. El factor de retención k = (tR − t₀)/t₀ y la resolución Rs = 2(tR2 − tR1)/(w1 + w2) describen la separación; Rs ≥ 1,5 suele indicar separación a línea base.' },
      { heading: 'Validación', body: 'Un método analítico se valida evaluando especificidad, linealidad, exactitud, precisión, límite de detección y cuantificación y robustez.' },
    ],
    keyConcepts: [
      { term: 'Beer–Lambert', definition: 'A = ε·b·c.' },
      { term: 'Resolución', definition: 'Medida de separación entre dos picos cromatográficos.' },
    ],
    simulationRoute: '/quimica', simulationLabel: 'Laboratorio de cromatografía', referenceIds: ['martin'],
  }),
  L({ id: 'microbiologia', level: 2, title: 'Microbiología farmacéutica', minutes: 20, status: 'en-desarrollo', quizModuleId: 'microbiologia', summary: 'Bacterias, mecanismos de resistencia y control microbiológico de productos.', objectives: ['Diferenciar bacterias grampositivas y gramnegativas', 'Describir mecanismos de resistencia', 'Explicar el control microbiológico de medicamentos'], sections: [{ heading: 'Panorama', body: 'La pared de peptidoglicano es la diana de los betalactámicos; el ribosoma bacteriano, la de macrólidos y aminoglucósidos; las topoisomerasas, la de las quinolonas. Las betalactamasas, las bombas de eflujo y las mutaciones de diana son mecanismos de resistencia frecuentes.' }], keyConcepts: [{ term: 'Betalactamasa', definition: 'Enzima bacteriana que hidroliza el anillo betalactámico.' }, { term: 'CMI', definition: 'Concentración mínima inhibitoria.' }], simulationRoute: '/atlas', simulationLabel: 'Antimicrobianos en el atlas', referenceIds: ['goodman'] }),
  L({ id: 'bioquimica', level: 2, title: 'Bioquímica', minutes: 20, status: 'en-desarrollo', quizModuleId: 'farmacologia-general', summary: 'Metabolismo intermediario y su relación con fármacos metabólicos.', objectives: ['Relacionar vías metabólicas con dianas terapéuticas'], sections: [{ heading: 'Panorama', body: 'La HMG-CoA reductasa (síntesis de colesterol) es la diana de las estatinas; la gluconeogénesis hepática se reduce con metformina; la vitamina K epóxido reductasa es inhibida por la warfarina.' }], keyConcepts: [{ term: 'HMG-CoA reductasa', definition: 'Enzima limitante de la síntesis de colesterol.' }], simulationRoute: '/atlas', simulationLabel: 'Atlas farmacológico', referenceIds: ['goodman'] }),
  L({ id: 'fisicoquimica', level: 2, title: 'Fisicoquímica farmacéutica', minutes: 20, status: 'en-desarrollo', quizModuleId: 'farmacotecnia', summary: 'Solubilidad, reparto, cinética química y estabilidad.', objectives: ['Aplicar la ecuación de Arrhenius', 'Calcular t90 en cinética de primer orden'], sections: [{ heading: 'Panorama', body: 'La velocidad de degradación aumenta con la temperatura según Arrhenius (k = A·e^(−Ea/RT)). En primer orden, t90 = 0,105/k: el tiempo en que se conserva el 90 % del contenido.' }], keyConcepts: [{ term: 't90', definition: 'Tiempo para que el contenido descienda al 90 % del inicial.' }], simulationRoute: '/farmacotecnia', simulationLabel: 'Estabilidad (Arrhenius)', referenceIds: ['martin', 'ich-q1a'] }),
  L({ id: 'farmacognosia', level: 2, title: 'Farmacognosia', minutes: 20, status: 'en-desarrollo', quizModuleId: 'farmacognosia', summary: 'Productos naturales como fuente de fármacos.', objectives: ['Clasificar metabolitos secundarios', 'Distinguir uso tradicional de evidencia farmacológica'], sections: [{ heading: 'Panorama', body: 'Alcaloides (morfina, cafeína), terpenos (artemisinina, paclitaxel), glucósidos cardiotónicos (digoxina) y flavonoides son ejemplos de metabolitos secundarios de interés. El uso tradicional no equivale a una indicación autorizada.' }], keyConcepts: [{ term: 'Metabolito secundario', definition: 'Compuesto no esencial para el metabolismo primario, a menudo con función defensiva.' }], simulationRoute: '/farmacognosia', simulationLabel: 'Laboratorio de farmacognosia', referenceIds: ['evans-pharmacognosy'] }),

  // ═══════════════════════ NIVEL 3 — FARMACIA PROFESIONAL ═══════════════════════
  L({
    id: 'farmacia-comunitaria', level: 3, title: 'Farmacia comunitaria', minutes: 25, status: 'completo', quizModuleId: 'farmacia-comunitaria',
    summary: 'Dispensación, revisión de recetas, indicación farmacéutica y gestión de inventario.',
    objectives: ['Aplicar un procedimiento sistemático de revisión de recetas', 'Gestionar existencias con criterio FEFO', 'Reconocer signos de alarma que requieren derivación'],
    sections: [
      { heading: 'Revisión de la receta', body: 'Antes de dispensar se verifica: validez (fecha, identificación del prescriptor), integridad (medicamento, concentración, forma, vía, instrucciones, cantidad), adecuación al paciente (alergias, edad, situaciones especiales), duplicidades e interacciones. Ante dudas, se contacta al prescriptor: el farmacéutico no completa ni modifica por su cuenta una receta ambigua.' },
      { heading: 'Gestión de inventario', body: 'FEFO (primero en caducar, primero en salir) reduce mermas por caducidad. Los productos caducados o dañados se separan (cuarentena) y no se dispensan. La cadena de frío (2–8 °C) se controla de manera continua; una excursión de temperatura puede invalidar el lote.' },
      { heading: 'Atención al público', body: 'La orientación incluye cómo y cuándo tomar el medicamento, su conservación y los signos de alarma. Algunos síntomas (dolor torácico, dificultad respiratoria, signos neurológicos) requieren derivación inmediata.' },
    ],
    keyConcepts: [
      { term: 'FEFO', definition: 'First Expired, First Out: salen primero los lotes con caducidad más próxima.' },
      { term: 'Cuarentena', definition: 'Separación física y documental de productos no aptos.' },
      { term: 'Cadena de frío', definition: 'Mantenimiento ininterrumpido de 2–8 °C para productos termolábiles.' },
    ],
    simulationRoute: '/farmacia', simulationLabel: 'Iniciar un turno', referenceIds: ['who-eml', 'arcsa'],
  }),
  L({
    id: 'farmacovigilancia', level: 3, title: 'Farmacovigilancia', minutes: 20, status: 'completo', quizModuleId: 'farmacovigilancia',
    summary: 'Detección, evaluación y prevención de reacciones adversas y errores de medicación.',
    objectives: ['Diferenciar evento adverso, reacción adversa y error de medicación', 'Aplicar el algoritmo de Naranjo', 'Explicar qué es una señal de seguridad'],
    sections: [
      { heading: 'Definiciones', body: 'Un evento adverso es cualquier suceso desfavorable durante el tratamiento, sin implicar causalidad. Una reacción adversa (RAM) es una respuesta nociva y no intencionada a un medicamento en la que existe al menos una posibilidad razonable de relación causal. Un error de medicación es un fallo prevenible en el proceso de uso.' },
      { heading: 'Causalidad', body: 'La secuencia temporal es necesaria pero no suficiente. Los algoritmos como el de Naranjo combinan temporalidad, retirada y reexposición, causas alternativas y evidencia objetiva para clasificar la relación como dudosa, posible, probable o definida.' },
      { heading: 'Señales y notificación', body: 'Una señal es información que sugiere una nueva asociación causal o un aspecto nuevo de una conocida. La notificación espontánea a la autoridad sanitaria es la base de la detección de señales. En PHARMAVERSE 3D, los formularios son educativos y no se transmiten.' },
    ],
    keyConcepts: [
      { term: 'RAM', definition: 'Reacción adversa a medicamento.' },
      { term: 'Señal', definition: 'Posible nueva relación causal que requiere evaluación.' },
      { term: 'Algoritmo de Naranjo', definition: 'Cuestionario de 10 ítems para estimar la causalidad.' },
    ],
    simulationRoute: '/farmacovigilancia', simulationLabel: 'Laboratorio de farmacovigilancia', referenceIds: ['naranjo-1981', 'who-pv'],
  }),
  L({ id: 'farmacologia-sistemas', level: 3, title: 'Farmacología por sistemas', minutes: 30, status: 'en-desarrollo', quizModuleId: 'farmacologia-general', summary: 'Fármacos cardiovasculares, respiratorios, del SNC y antimicrobianos.', objectives: ['Relacionar mecanismos con indicaciones y efectos adversos por sistema'], sections: [{ heading: 'Panorama', body: 'Usa el atlas para recorrer familias: IECA/ARA-II, betabloqueantes, diuréticos, broncodilatadores, ISRS, benzodiacepinas y antimicrobianos. Compara mecanismos y precauciones con el comparador.' }], keyConcepts: [{ term: 'Clase farmacológica', definition: 'Grupo de fármacos con mecanismo común.' }], simulationRoute: '/atlas', simulationLabel: 'Comparador de principios activos', referenceIds: ['katzung'] }),
  L({ id: 'farmacia-clinica', level: 3, title: 'Farmacia clínica', minutes: 30, status: 'en-desarrollo', quizModuleId: 'farmacia-clinica', summary: 'Seguimiento farmacoterapéutico, conciliación y problemas relacionados con medicamentos.', objectives: ['Realizar una conciliación de medicación', 'Identificar problemas relacionados con medicamentos'], sections: [{ heading: 'Panorama', body: 'La conciliación compara la medicación previa con la prescrita en cada transición asistencial para detectar omisiones, duplicidades y discrepancias. Los casos clínicos del hospital virtual permiten practicarla.' }], keyConcepts: [{ term: 'Conciliación', definition: 'Comparación sistemática de listas de medicación en transiciones asistenciales.' }], simulationRoute: '/hospital', simulationLabel: 'Hospital virtual', referenceIds: ['beers-2023'] }),
  L({ id: 'toxicologia', level: 3, title: 'Toxicología', minutes: 20, status: 'en-desarrollo', quizModuleId: 'toxicologia', summary: 'Dosis-respuesta, toxicocinética y órganos diana.', objectives: ['Interpretar índice terapéutico y margen de seguridad'], sections: [{ heading: 'Panorama', body: '“La dosis hace el veneno”. El índice terapéutico (TD50/ED50) resume la separación entre efecto deseado y tóxico; los fármacos de margen estrecho (warfarina, digoxina) requieren especial vigilancia.' }], keyConcepts: [{ term: 'Índice terapéutico', definition: 'TD50/ED50.' }], simulationRoute: '/toxicologia', simulationLabel: 'Laboratorio de toxicología', referenceIds: ['goodman'] }),
  L({ id: 'tecnologia-farmaceutica', level: 3, title: 'Tecnología farmacéutica', minutes: 20, status: 'en-desarrollo', quizModuleId: 'industria', summary: 'Operaciones unitarias y escalado.', objectives: ['Describir granulación, compresión y recubrimiento'], sections: [{ heading: 'Panorama', body: 'Mezclado, granulación (húmeda o seca), secado, compresión y recubrimiento son operaciones clave en la fabricación de sólidos orales.' }], keyConcepts: [{ term: 'Granulación', definition: 'Aglomeración de partículas para mejorar flujo y compactabilidad.' }], simulationRoute: '/industria', simulationLabel: 'Planta farmacéutica', referenceIds: ['aulton'] }),
  L({ id: 'gestion-calidad', level: 3, title: 'Gestión de calidad', minutes: 20, status: 'en-desarrollo', quizModuleId: 'industria', summary: 'BPM, control y aseguramiento de calidad, gestión de riesgos.', objectives: ['Diferenciar control y aseguramiento de calidad', 'Explicar qué es un resultado fuera de especificación'], sections: [{ heading: 'Panorama', body: 'El control de calidad analiza; el aseguramiento de calidad garantiza que el sistema produzca de forma consistente. Un resultado fuera de especificación (OOS) exige investigación antes de decidir sobre el lote.' }], keyConcepts: [{ term: 'OOS', definition: 'Resultado fuera de especificación.' }], simulationRoute: '/industria', simulationLabel: 'Liberación de lotes', referenceIds: ['who-gmp', 'ich-q9'] }),
  L({ id: 'legislacion', level: 3, title: 'Legislación farmacéutica', minutes: 15, status: 'en-desarrollo', quizModuleId: 'farmacia-comunitaria', summary: 'Marco regulatorio: autorización, condiciones de venta y responsabilidades.', objectives: ['Distinguir información regulatoria de distintas jurisdicciones'], sections: [{ heading: 'Panorama', body: 'Cada país regula la autorización de medicamentos y sus condiciones de dispensación. La información de la FDA (EE. UU.) o la EMA (UE) no sustituye a la de ARCSA para Ecuador. Las reglas de este simulador son ficticias.' }], keyConcepts: [{ term: 'Autorización de comercialización', definition: 'Permiso de la autoridad sanitaria para comercializar un medicamento.' }], simulationRoute: '/biblioteca', simulationLabel: 'Fuentes regulatorias', referenceIds: ['arcsa', 'fda-drugs', 'ema'] }),

  // ═══════════════════════ NIVEL 4 — ESPECIALIZACIÓN ═══════════════════════
  L({
    id: 'pk-avanzada', level: 4, title: 'Farmacocinética avanzada', minutes: 30, status: 'completo', quizModuleId: 'farmacocinetica',
    summary: 'Absorción de primer orden, dosis múltiples, acumulación y estado estacionario.',
    objectives: ['Derivar Cmax y Tmax del modelo oral', 'Calcular el factor de acumulación', 'Explicar la cinética flip-flop'],
    sections: [
      { heading: 'Modelo oral de primer orden', body: 'C(t) = F·D·ka/(Vd·(ka − ke))·(e^(−ke·t) − e^(−ka·t)). Tmax = ln(ka/ke)/(ka − ke) no depende de la dosis. Cuando ka = ke el modelo tiene un límite analítico: C(t) = F·D·k·t·e^(−k·t)/Vd, con Tmax = 1/k.' },
      { heading: 'Dosis múltiples', body: 'Con cinética lineal se aplica el principio de superposición. El factor de acumulación R = 1/(1 − e^(−ke·τ)) y la concentración media en estado estacionario Css,prom = F·D/(CL·τ). Se alcanza ≈ 90 % del estado estacionario tras ≈ 3,3 semividas, independientemente de la dosis.' },
      { heading: 'Flip-flop', body: 'Si ka < ke, la fase terminal refleja la absorción y no la eliminación. Es típico de formulaciones de liberación prolongada y puede llevar a estimar mal la semivida de eliminación.' },
    ],
    keyConcepts: [
      { term: 'Factor de acumulación', definition: 'R = 1/(1 − e^(−ke·τ)).' },
      { term: 'Estado estacionario', definition: 'Equilibrio en que la entrada iguala a la eliminación en cada intervalo.' },
      { term: 'Flip-flop', definition: 'Absorción más lenta que la eliminación (ka < ke).' },
    ],
    simulationRoute: '/farmacocinetica', simulationLabel: 'Dosis múltiples', referenceIds: ['rowland-tozer'],
  }),
  L({
    id: 'farmacodinamia', level: 4, title: 'Farmacodinamia', minutes: 25, status: 'completo', quizModuleId: 'farmacodinamia',
    summary: 'Modelo Emax, coeficiente de Hill, agonismo parcial y antagonismo.',
    objectives: ['Interpretar E0, Emax, EC50 y n', 'Distinguir antagonismo competitivo y no competitivo en una curva', 'Calcular la razón de dosis de Schild'],
    sections: [
      { heading: 'Ecuación Emax', body: 'E = E0 + Emax·Cⁿ/(EC50ⁿ + Cⁿ). La EC50 mide potencia; Emax, eficacia máxima; n, la pendiente (n > 1 = respuesta más “todo o nada”). En escala logarítmica la curva es sigmoide.' },
      { heading: 'Antagonismo', body: 'Un antagonista competitivo desplaza la curva a la derecha sin cambiar Emax (es superable): EC50 aparente = EC50·(1 + [B]/KB). Un antagonista no competitivo reduce el Emax alcanzable. La razón de dosis de Schild es DR = 1 + [B]/KB.' },
      { heading: 'Agonistas parciales', body: 'Tienen actividad intrínseca menor que 1: aun con ocupación completa no alcanzan el Emax del sistema. En presencia de un agonista completo pueden comportarse como antagonistas.' },
    ],
    keyConcepts: [
      { term: 'Potencia', definition: 'Cantidad de fármaco necesaria para un efecto dado (EC50).' },
      { term: 'Eficacia', definition: 'Efecto máximo alcanzable (Emax).' },
      { term: 'Coeficiente de Hill', definition: 'Pendiente de la curva concentración-respuesta.' },
    ],
    simulationRoute: '/farmacodinamia', simulationLabel: 'Laboratorio de farmacodinamia', referenceIds: ['rang-dale', 'rowland-tozer'],
  }),
  L({ id: 'farmacia-hospitalaria', level: 4, title: 'Farmacia hospitalaria', minutes: 25, status: 'en-desarrollo', quizModuleId: 'farmacia-clinica', summary: 'Medicamentos de alto riesgo, distribución en dosis unitarias y monitorización.', objectives: ['Identificar medicamentos de alto riesgo', 'Describir la validación farmacéutica de prescripciones hospitalarias'], sections: [{ heading: 'Panorama', body: 'Insulinas, anticoagulantes, opioides y electrolitos concentrados son medicamentos de alto riesgo: los errores tienen consecuencias graves y requieren barreras de seguridad.' }], keyConcepts: [{ term: 'Medicamento de alto riesgo', definition: 'Aquel cuyo error de uso tiene alta probabilidad de causar daño grave.' }], simulationRoute: '/hospital', simulationLabel: 'Hospital virtual', referenceIds: ['beers-2023'] }),
  L({ id: 'biotecnologia', level: 4, title: 'Biotecnología farmacéutica', minutes: 25, status: 'en-desarrollo', quizModuleId: 'farmacognosia', summary: 'Proteínas terapéuticas, anticuerpos monoclonales, vacunas y biosimilares.', objectives: ['Explicar la nomenclatura de anticuerpos monoclonales', 'Diferenciar biosimilar de genérico'], sections: [{ heading: 'Panorama', body: 'Los productos biológicos se obtienen de sistemas vivos; su complejidad hace que un biosimilar sea “altamente similar” al de referencia, no idéntico como un genérico de molécula pequeña.' }], keyConcepts: [{ term: 'Biosimilar', definition: 'Biológico altamente similar a uno de referencia, sin diferencias clínicamente significativas.' }], simulationRoute: '/farmacognosia', simulationLabel: 'Biotecnología', referenceIds: ['ema'] }),
  L({ id: 'investigacion-clinica', level: 4, title: 'Investigación clínica', minutes: 20, status: 'en-desarrollo', quizModuleId: 'industria', summary: 'Fases de los ensayos clínicos y buenas prácticas clínicas.', objectives: ['Describir las fases I a IV'], sections: [{ heading: 'Panorama', body: 'Fase I: seguridad y farmacocinética; fase II: eficacia preliminar y dosis; fase III: confirmación de eficacia y seguridad; fase IV: poscomercialización. Las BPC (ICH E6) protegen a los participantes y la integridad de los datos.' }], keyConcepts: [{ term: 'BPC', definition: 'Buenas prácticas clínicas (ICH E6).' }], simulationRoute: '/industria', simulationLabel: 'Pipeline de I+D', referenceIds: ['ich-e6'] }),
  L({ id: 'industria-farmaceutica', level: 4, title: 'Industria farmacéutica', minutes: 20, status: 'en-desarrollo', quizModuleId: 'industria', summary: 'Del laboratorio a la planta: producción, estabilidad y trazabilidad.', objectives: ['Explicar la liberación de lotes y la retirada de productos'], sections: [{ heading: 'Panorama', body: 'Cada lote se libera tras revisar sus resultados analíticos y su documentación. La trazabilidad permite localizar todas las unidades de un lote ante una retirada.' }], keyConcepts: [{ term: 'Trazabilidad', definition: 'Capacidad de seguir un lote a lo largo de la cadena de suministro.' }], simulationRoute: '/industria', simulationLabel: 'Planta virtual', referenceIds: ['who-gmp'] }),
  L({ id: 'farmacologia-molecular', level: 4, title: 'Farmacología molecular', minutes: 25, status: 'en-desarrollo', quizModuleId: 'quimica-farmaceutica', summary: 'Interacción ligando-receptor a nivel estructural.', objectives: ['Relacionar grupos funcionales con interacciones en el sitio de unión'], sections: [{ heading: 'Panorama', body: 'Enlaces de hidrógeno, interacciones iónicas, hidrofóbicas y π–π estabilizan el complejo ligando-receptor. La visualización del laboratorio molecular es conceptual, no un docking calculado.' }], keyConcepts: [{ term: 'Farmacóforo', definition: 'Disposición espacial de rasgos necesarios para la actividad.' }], simulationRoute: '/laboratorio-molecular', simulationLabel: 'Laboratorio molecular 3D', referenceIds: ['rang-dale'] }),
  L({ id: 'seguridad-medicamento', level: 4, title: 'Seguridad del medicamento', minutes: 20, status: 'en-desarrollo', quizModuleId: 'interacciones', summary: 'Interacciones, poblaciones especiales y prevención de errores.', objectives: ['Clasificar interacciones farmacocinéticas y farmacodinámicas'], sections: [{ heading: 'Panorama', body: 'Las interacciones farmacocinéticas modifican la concentración (p. ej., inhibición de CYP3A4); las farmacodinámicas, el efecto (p. ej., suma de depresores del SNC). La ausencia de una interacción en una base de datos no garantiza seguridad.' }], keyConcepts: [{ term: 'Interacción farmacocinética', definition: 'Altera la absorción, distribución, metabolismo o excreción.' }], simulationRoute: '/interacciones', simulationLabel: 'Detective de interacciones', referenceIds: ['fda-ddi'] }),
];

export const LESSON_MAP = new Map(LESSONS.map((l) => [l.id, l]));

export const LEVEL_INFO: Record<1 | 2 | 3 | 4, { title: string; description: string }> = {
  1: { title: 'Fundamentos', description: 'Biología, química, anatomía, fisiología, matemáticas e introducción a la farmacia.' },
  2: { title: 'Ciencias farmacéuticas', description: 'Microbiología, bioquímica, fisicoquímica, análisis, farmacognosia, farmacotecnia y farmacología general.' },
  3: { title: 'Farmacia profesional', description: 'Farmacia comunitaria y clínica, toxicología, farmacovigilancia, tecnología, calidad y legislación.' },
  4: { title: 'Especialización', description: 'Farmacocinética avanzada, farmacodinamia, farmacia hospitalaria, biotecnología, investigación e industria.' },
};
