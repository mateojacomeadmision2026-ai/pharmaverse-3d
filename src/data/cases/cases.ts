import type { ClinicalCase } from '@/types';

/**
 * Motor de casos clínicos — 12 casos FICTICIOS completos.
 * Objetivo: razonamiento farmacéutico. No contienen recomendaciones para pacientes reales.
 * Las decisiones correctas se limitan a identificar problemas y a qué profesional comunicarlos.
 */
const opt = (id: string, text: string, correct: boolean, feedback: string) => ({ id, text, correct, feedback });

export const CASES: ClinicalCase[] = [
  {
    id: 'caso-01', title: 'Hipertensión y tos persistente', level: 2, specialty: 'Cardiovascular',
    objective: 'Relacionar un efecto adverso con el mecanismo de un IECA.',
    patient: { id: 'cp-01', name: 'Sra. M. Herrera (ficticia)', age: 58, sex: 'F', weightKg: 70, allergies: [], conditions: ['Hipertensión arterial'], currentMedications: ['enalapril'] },
    history: 'Inició enalapril hace 6 semanas. Refiere tos seca, irritativa, sin fiebre ni expectoración, que no mejora con antitusivos de venta libre.',
    medications: [{ name: 'Enalapril (tratamiento crónico ficticio)', drugId: 'enalapril', regimen: 'Una vez al día' }],
    labs: [{ name: 'Potasio', value: '4,6 mmol/L', reference: '3,5–5,1', flag: 'normal' }, { name: 'Creatinina', value: '0,9 mg/dL', reference: '0,5–1,1', flag: 'normal' }],
    infoRequests: [
      { id: 'i1', label: '¿Fumadora o síntomas respiratorios previos?', result: 'No fuma; sin enfermedad respiratoria conocida.', relevant: true },
      { id: 'i2', label: '¿Relación temporal con el inicio de enalapril?', result: 'La tos comenzó unas 2 semanas después de iniciar el tratamiento.', relevant: true },
      { id: 'i3', label: 'Grupo sanguíneo', result: 'O+ (dato no pertinente).', relevant: false },
    ],
    questions: [
      { id: 'q1', prompt: '¿Cuál es la hipótesis más probable?', options: [opt('a', 'Tos por acumulación de bradicinina asociada al IECA', true, 'Efecto adverso de clase característico de los IECA.'), opt('b', 'Neumonía bacteriana', false, 'Sin fiebre ni expectoración, es poco probable.'), opt('c', 'Alergia al paracetamol', false, 'No hay relación.')] },
      { id: 'q2', prompt: '¿Cuál es la actuación farmacéutica adecuada?', options: [opt('a', 'Suspender el enalapril por cuenta propia', false, 'No se suspende un antihipertensivo sin el prescriptor.'), opt('b', 'Comunicar la sospecha al médico; un ARA-II suele ser una alternativa que él valorará', true, 'Correcto: el cambio corresponde al prescriptor.'), opt('c', 'Recomendar más antitusivos', false, 'Trata el síntoma sin abordar la causa.')] },
    ],
    takeaways: ['La tos seca es un efecto de clase de los IECA (bradicinina).', 'Los ARA-II no aumentan la bradicinina de forma relevante.', 'El farmacéutico comunica; el prescriptor decide el cambio.'],
    referenceIds: ['katzung', 'dailymed'],
  },
  {
    id: 'caso-02', title: 'Diabetes tipo 2 y función renal', level: 3, specialty: 'Endocrinología',
    objective: 'Evaluar la seguridad de metformina según la función renal.',
    patient: { id: 'cp-02', name: 'Sr. R. Andrade (ficticio)', age: 72, sex: 'M', weightKg: 80, allergies: [], conditions: ['Diabetes tipo 2', 'Enfermedad renal crónica'], currentMedications: ['metformina', 'enalapril'] },
    history: 'Control rutinario. Usa metformina desde hace años. El último análisis muestra descenso de la función renal.',
    medications: [{ name: 'Metformina', drugId: 'metformina', regimen: 'Dos veces al día' }, { name: 'Enalapril', drugId: 'enalapril', regimen: 'Una vez al día' }],
    labs: [{ name: 'TFGe', value: '26 mL/min/1,73 m²', reference: '> 60', flag: 'bajo' }, { name: 'HbA1c', value: '7,1 %', reference: '< 7 (objetivo individual)', flag: 'alto' }, { name: 'Potasio', value: '5,3 mmol/L', reference: '3,5–5,1', flag: 'alto' }],
    infoRequests: [
      { id: 'i1', label: 'Evolución de la TFGe', result: 'Hace un año: 41 mL/min/1,73 m².', relevant: true },
      { id: 'i2', label: 'Episodios recientes de deshidratación o contraste yodado', result: 'Ninguno referido.', relevant: true },
      { id: 'i3', label: 'Color de ojos', result: 'Marrones (no pertinente).', relevant: false },
    ],
    questions: [
      { id: 'q1', prompt: '¿Qué problema relacionado con medicamentos identificas?', options: [opt('a', 'Metformina con TFGe < 30: contraindicada según fichas técnicas actuales', true, 'Riesgo de acumulación y acidosis láctica.'), opt('b', 'Ninguno, la HbA1c está casi en objetivo', false, 'La seguridad prima sobre el control glucémico.'), opt('c', 'Alergia a metformina', false, 'No hay datos.')] },
      { id: 'q2', prompt: '¿Qué otro hallazgo merece comunicarse?', options: [opt('a', 'Potasio elevado en paciente con IECA y ERC', true, 'Vigilancia de hiperpotasemia.'), opt('b', 'Ninguno', false, 'El potasio está por encima del rango.'), opt('c', 'HbA1c demasiado baja', false, 'No lo está.')] },
    ],
    takeaways: ['La función renal condiciona el uso seguro de metformina.', 'IECA + ERC → vigilar potasio.', 'Las decisiones de cambio corresponden al equipo médico.'],
    referenceIds: ['dailymed', 'katzung'],
  },
  {
    id: 'caso-03', title: 'Polimedicación en el adulto mayor', level: 3, specialty: 'Geriatría',
    objective: 'Detectar medicamentos potencialmente inapropiados e interacciones.',
    patient: { id: 'cp-03', name: 'Sra. E. Villacrés (ficticia)', age: 84, sex: 'F', weightKg: 52, allergies: [], conditions: ['Insomnio', 'Artrosis', 'Hipertensión', 'Caídas recientes'], currentMedications: ['diazepam', 'tramadol', 'ibuprofeno', 'losartan'] },
    history: 'La familia refiere somnolencia diurna y dos caídas en el último mes.',
    medications: [{ name: 'Diazepam', drugId: 'diazepam', regimen: 'Por la noche' }, { name: 'Tramadol', drugId: 'tramadol', regimen: 'Cada 8 h' }, { name: 'Ibuprofeno', drugId: 'ibuprofeno', regimen: 'Cada 8 h desde hace 2 meses' }, { name: 'Losartán', drugId: 'losartan', regimen: 'Una vez al día' }],
    labs: [{ name: 'Creatinina', value: '1,4 mg/dL', reference: '0,5–1,1', flag: 'alto' }, { name: 'Sodio', value: '134 mmol/L', reference: '135–145', flag: 'bajo' }],
    infoRequests: [
      { id: 'i1', label: '¿Quién prescribió cada medicamento?', result: 'Tres prescriptores distintos; el ibuprofeno lo inició por su cuenta.', relevant: true },
      { id: 'i2', label: '¿Consumo de alcohol?', result: 'Ocasional.', relevant: true },
      { id: 'i3', label: 'Deporte favorito', result: 'Ninguno (no pertinente).', relevant: false },
    ],
    questions: [
      { id: 'q1', multiple: true, prompt: 'Selecciona TODOS los problemas relevantes.', options: [opt('a', 'Benzodiacepina de semivida larga en adulto mayor con caídas', true, 'Criterios de Beers.'), opt('b', 'Opioide + benzodiacepina: depresión del SNC', true, 'Advertencia regulatoria.'), opt('c', 'AINE + ARA-II con creatinina elevada', true, 'Riesgo renal.'), opt('d', 'Losartán contraindicado por la edad', false, 'La edad por sí sola no lo contraindica.')] },
      { id: 'q2', prompt: '¿Cuál es la intervención más adecuada?', options: [opt('a', 'Revisión integral de la medicación comunicada a los prescriptores', true, 'Correcto: enfoque coordinado.'), opt('b', 'Retirar todo de inmediato', false, 'La retirada brusca de benzodiacepinas puede ser peligrosa.'), opt('c', 'Añadir un hipnótico más', false, 'Aumenta el riesgo.')] },
    ],
    takeaways: ['La polimedicación multiplica las interacciones.', 'Los criterios de Beers orientan la detección de MPI.', 'Coordinar con todos los prescriptores.'],
    referenceIds: ['beers-2023', 'fda-opioid-benzo-2016'],
  },
  {
    id: 'caso-04', title: 'Anticoagulación y nuevo antibiótico', level: 3, specialty: 'Hematología',
    objective: 'Identificar una interacción que altera el INR.',
    patient: { id: 'cp-04', name: 'Sr. J. Paredes (ficticio)', age: 67, sex: 'M', weightKg: 76, allergies: [], conditions: ['Fibrilación auricular', 'Infección urinaria'], currentMedications: ['warfarina', 'ciprofloxacino'] },
    history: 'Inició ciprofloxacino hace 4 días. Refiere hematomas fáciles.',
    medications: [{ name: 'Warfarina', drugId: 'warfarina', regimen: 'Diaria según control' }, { name: 'Ciprofloxacino', drugId: 'ciprofloxacino', regimen: 'Cada 12 h por 7 días' }],
    labs: [{ name: 'INR', value: '4,8', reference: 'Objetivo indicado por su médico: 2–3', flag: 'alto' }, { name: 'Hemoglobina', value: '13,1 g/dL', reference: '13–17', flag: 'normal' }],
    infoRequests: [
      { id: 'i1', label: 'INR previo al antibiótico', result: '2,4 hace dos semanas.', relevant: true },
      { id: 'i2', label: '¿Sangrado activo o heces oscuras?', result: 'No refiere.', relevant: true },
      { id: 'i3', label: 'Talla de calzado', result: '42 (no pertinente).', relevant: false },
    ],
    questions: [
      { id: 'q1', prompt: '¿Cuál es la explicación más probable del INR elevado?', options: [opt('a', 'Interacción warfarina–ciprofloxacino', true, 'Documentada; mecanismo mixto.'), opt('b', 'Error del laboratorio, sin duda', false, 'Hay una explicación plausible.'), opt('c', 'Exceso de vitamina K en la dieta', false, 'Eso reduciría el INR.')] },
      { id: 'q2', prompt: '¿Qué se debe hacer?', options: [opt('a', 'Comunicar urgentemente al médico responsable del control de anticoagulación', true, 'Correcto.'), opt('b', 'Recomendar ácido acetilsalicílico para el dolor', false, 'Aumentaría el riesgo de sangrado.'), opt('c', 'Esperar al próximo control mensual', false, 'Demora inaceptable.')] },
    ],
    takeaways: ['Los antibióticos pueden alterar el INR.', 'Toda modificación en un paciente anticoagulado requiere vigilancia.'],
    referenceIds: ['fda-ddi', 'dailymed'],
  },
  {
    id: 'caso-05', title: 'Sospecha de reacción adversa cutánea', level: 2, specialty: 'Farmacovigilancia',
    objective: 'Aplicar el razonamiento de causalidad.',
    patient: { id: 'cp-05', name: 'Joven L. Castro (ficticio)', age: 19, sex: 'M', weightKg: 68, allergies: [], conditions: ['Faringitis', 'Mononucleosis infecciosa (confirmada después)'], currentMedications: ['amoxicilina'] },
    history: 'Al tercer día de amoxicilina aparece un exantema maculopapular generalizado. Días después se confirma mononucleosis.',
    medications: [{ name: 'Amoxicilina', drugId: 'amoxicilina', regimen: 'Cada 8 h' }],
    labs: [{ name: 'Linfocitos atípicos', value: 'Presentes', reference: 'Ausentes', flag: 'alto' }],
    infoRequests: [
      { id: 'i1', label: 'Signos de gravedad (mucosas, ampollas, fiebre alta)', result: 'No hay afectación de mucosas ni ampollas.', relevant: true },
      { id: 'i2', label: 'Exposición previa a penicilinas', result: 'Tolerada sin problemas a los 10 años.', relevant: true },
      { id: 'i3', label: 'Música preferida', result: 'Rock (no pertinente).', relevant: false },
    ],
    questions: [
      { id: 'q1', prompt: '¿Qué afirmación es correcta?', options: [opt('a', 'El exantema por aminopenicilinas es frecuente en la mononucleosis', true, 'Asociación conocida.'), opt('b', 'La relación temporal prueba una alergia verdadera', false, 'Temporalidad ≠ causalidad demostrada.'), opt('c', 'Nunca debe notificarse', false, 'Las sospechas deben notificarse.')] },
      { id: 'q2', prompt: '¿Qué actuación corresponde?', options: [opt('a', 'Informar al prescriptor y registrar/notificar la sospecha', true, 'Correcto.'), opt('b', 'Cambiar de antibiótico por iniciativa propia', false, 'Decisión del prescriptor.'), opt('c', 'Ignorarlo', false, 'Incorrecto.')] },
    ],
    takeaways: ['La temporalidad es necesaria pero no suficiente.', 'Factores del paciente (infección viral) modifican el riesgo.'],
    referenceIds: ['naranjo-1981', 'who-pv'],
  },
  {
    id: 'caso-06', title: 'Duplicidad de analgésicos', level: 1, specialty: 'Farmacia comunitaria',
    objective: 'Detectar duplicidad de paracetamol en combinaciones.',
    patient: { id: 'cp-06', name: 'Sra. P. Molina (ficticia)', age: 35, sex: 'F', weightKg: 60, allergies: [], conditions: ['Cuadro gripal'], currentMedications: ['paracetamol'] },
    history: 'Toma paracetamol por fiebre y además un antigripal combinado de venta libre que también contiene paracetamol (producto ficticio).',
    medications: [{ name: 'Paracetamol', drugId: 'paracetamol', regimen: 'Cada 6 h' }, { name: 'Antigripal combinado (ficticio) con paracetamol', regimen: 'Cada 6 h' }],
    labs: [],
    infoRequests: [
      { id: 'i1', label: 'Composición del antigripal', result: 'Contiene paracetamol + descongestionante + antihistamínico.', relevant: true },
      { id: 'i2', label: 'Consumo de alcohol', result: 'Ocasional.', relevant: true },
      { id: 'i3', label: 'Mascota', result: 'Un gato (no pertinente).', relevant: false },
    ],
    questions: [
      { id: 'q1', prompt: '¿Cuál es el problema?', options: [opt('a', 'Duplicidad de paracetamol con riesgo de superar el máximo diario', true, 'Problema frecuente y prevenible.'), opt('b', 'Interacción paracetamol–gato', false, 'No existe.'), opt('c', 'Ninguno', false, 'Hay duplicidad.')] },
      { id: 'q2', prompt: '¿Qué orientación es adecuada?', options: [opt('a', 'Explicar la duplicidad y revisar las etiquetas; consultar con el profesional', true, 'Educación sanitaria.'), opt('b', 'Duplicar el antigripal', false, 'Peligroso.')] },
    ],
    takeaways: ['Revisar la composición de los productos combinados.', 'El paracetamol aparece en múltiples productos.'],
    referenceIds: ['dailymed'],
  },
  {
    id: 'caso-07', title: 'Asma y betabloqueante', level: 2, specialty: 'Respiratorio',
    objective: 'Reconocer una interacción farmacodinámica de riesgo.',
    patient: { id: 'cp-07', name: 'Sr. D. Benítez (ficticio)', age: 45, sex: 'M', weightKg: 85, allergies: [], conditions: ['Asma', 'Migraña'], currentMedications: ['salbutamol', 'budesonida'] },
    history: 'Recibe una nueva receta de propranolol para profilaxis de migraña.',
    medications: [{ name: 'Salbutamol', drugId: 'salbutamol', regimen: 'A demanda' }, { name: 'Budesonida inhalada', drugId: 'budesonida', regimen: 'Dos veces al día' }, { name: 'Propranolol (nuevo)', drugId: 'propranolol', regimen: 'Según receta' }],
    labs: [],
    infoRequests: [
      { id: 'i1', label: '¿Exacerbaciones recientes?', result: 'Una exacerbación hace 3 meses.', relevant: true },
      { id: 'i2', label: '¿El neurólogo conoce el diagnóstico de asma?', result: 'No consta en la receta.', relevant: true },
      { id: 'i3', label: 'Color favorito', result: 'Azul (no pertinente).', relevant: false },
    ],
    questions: [
      { id: 'q1', prompt: '¿Qué problema hay?', options: [opt('a', 'Propranolol (no selectivo) puede provocar broncoespasmo y antagonizar el salbutamol', true, 'Contraindicación relevante en asma.'), opt('b', 'Duplicidad de corticoides', false, 'No.'), opt('c', 'Ninguno', false, 'Sí hay un problema.')] },
      { id: 'q2', prompt: '¿Actuación?', options: [opt('a', 'Contactar al prescriptor antes de dispensar', true, 'Correcto.'), opt('b', 'Dispensar y recomendar más salbutamol', false, 'Peligroso.')] },
    ],
    takeaways: ['Los betabloqueantes no selectivos están contraindicados en asma.', 'Verificar que todos los prescriptores conozcan los diagnósticos.'],
    referenceIds: ['katzung'],
  },
  {
    id: 'caso-08', title: 'Hiperpotasemia en insuficiencia cardíaca', level: 3, specialty: 'Cardiovascular',
    objective: 'Relacionar fármacos con alteraciones electrolíticas.',
    patient: { id: 'cp-08', name: 'Sr. H. Tapia (ficticio)', age: 70, sex: 'M', weightKg: 74, allergies: [], conditions: ['Insuficiencia cardíaca', 'Enfermedad renal crónica moderada'], currentMedications: ['enalapril', 'espironolactona', 'furosemida'] },
    history: 'Debilidad muscular de dos días. Toma además un suplemento de potasio de venta libre.',
    medications: [{ name: 'Enalapril', drugId: 'enalapril', regimen: 'Dos veces al día' }, { name: 'Espironolactona', drugId: 'espironolactona', regimen: 'Una vez al día' }, { name: 'Furosemida', drugId: 'furosemida', regimen: 'Por la mañana' }, { name: 'Suplemento de potasio (ficticio)', regimen: 'Diario' }],
    labs: [{ name: 'Potasio', value: '6,1 mmol/L', reference: '3,5–5,1', flag: 'alto' }, { name: 'Creatinina', value: '1,8 mg/dL', reference: '0,7–1,2', flag: 'alto' }],
    infoRequests: [
      { id: 'i1', label: '¿Quién indicó el suplemento de potasio?', result: 'Nadie; lo compró por su cuenta.', relevant: true },
      { id: 'i2', label: 'Electrocardiograma', result: 'Pendiente (el equipo médico lo solicitará).', relevant: true },
      { id: 'i3', label: 'Ciudad natal', result: 'Cuenca (no pertinente).', relevant: false },
    ],
    questions: [
      { id: 'q1', multiple: true, prompt: 'Factores que contribuyen a la hiperpotasemia:', options: [opt('a', 'IECA', true, 'Reduce la aldosterona.'), opt('b', 'Espironolactona', true, 'Antagoniza la aldosterona.'), opt('c', 'Suplemento de potasio', true, 'Aporte exógeno.'), opt('d', 'Furosemida', false, 'Tiende a reducir el potasio.')] },
      { id: 'q2', prompt: 'Prioridad:', options: [opt('a', 'Derivación médica urgente (potasio > 6 con síntomas)', true, 'Situación potencialmente grave.'), opt('b', 'Recomendar plátanos', false, 'Incorrecto.'), opt('c', 'Esperar', false, 'Incorrecto.')] },
    ],
    takeaways: ['IECA + antagonista mineralocorticoide + suplementos → hiperpotasemia.', 'La automedicación con suplementos también es medicación.'],
    referenceIds: ['katzung', 'dailymed'],
  },
  {
    id: 'caso-09', title: 'Falta de adherencia', level: 1, specialty: 'Farmacia comunitaria',
    objective: 'Identificar causas de falta de adherencia y estrategias educativas.',
    patient: { id: 'cp-09', name: 'Sra. G. Zambrano (ficticia)', age: 52, sex: 'F', weightKg: 78, allergies: [], conditions: ['Hipertensión', 'Dislipidemia'], currentMedications: ['amlodipino', 'atorvastatina'] },
    history: 'Las fechas de retiro muestran que recoge sus medicamentos cada 2–3 meses aunque los envases son para 30 días. Refiere tobillos hinchados.',
    medications: [{ name: 'Amlodipino', drugId: 'amlodipino', regimen: 'Una vez al día' }, { name: 'Atorvastatina', drugId: 'atorvastatina', regimen: 'Una vez al día' }],
    labs: [{ name: 'Presión arterial (farmacia)', value: '158/96 mmHg', reference: 'Objetivo individual', flag: 'alto' }],
    infoRequests: [
      { id: 'i1', label: '¿Por qué no toma el amlodipino todos los días?', result: 'Le molesta la hinchazón de tobillos.', relevant: true },
      { id: 'i2', label: '¿Entiende para qué sirve cada medicamento?', result: 'Cree que la estatina “es para la presión”.', relevant: true },
      { id: 'i3', label: 'Marca de su teléfono', result: 'No pertinente.', relevant: false },
    ],
    questions: [
      { id: 'q1', prompt: '¿Cuál es el problema principal?', options: [opt('a', 'Falta de adherencia por efecto adverso (edema) y desconocimiento', true, 'Causa identificable y abordable.'), opt('b', 'Resistencia al amlodipino', false, 'No hay evidencia.'), opt('c', 'Alergia', false, 'No.')] },
      { id: 'q2', prompt: 'Intervención:', options: [opt('a', 'Educación sobre cada medicamento y comunicar el edema al médico', true, 'Correcto.'), opt('b', 'Recomendar tomarlo solo cuando la presión esté alta', false, 'Incorrecto.')] },
    ],
    takeaways: ['Los registros de retiro revelan problemas de adherencia.', 'Los efectos adversos son causa frecuente de abandono.'],
    referenceIds: ['katzung'],
  },
  {
    id: 'caso-10', title: 'Gastroprotección y antiagregación', level: 3, specialty: 'Cardiovascular',
    objective: 'Evaluar la combinación clopidogrel–omeprazol.',
    patient: { id: 'cp-10', name: 'Sr. A. Proaño (ficticio)', age: 61, sex: 'M', weightKg: 90, allergies: [], conditions: ['Síndrome coronario reciente', 'Antecedente de úlcera'], currentMedications: ['clopidogrel', 'acido-acetilsalicilico', 'omeprazol'] },
    history: 'Al alta recibe doble antiagregación y omeprazol para gastroprotección.',
    medications: [{ name: 'Clopidogrel', drugId: 'clopidogrel', regimen: 'Diario' }, { name: 'Ácido acetilsalicílico', drugId: 'acido-acetilsalicilico', regimen: 'Diario (dosis baja)' }, { name: 'Omeprazol', drugId: 'omeprazol', regimen: 'Diario' }],
    labs: [],
    infoRequests: [
      { id: 'i1', label: 'Indicación y duración de la doble antiagregación', result: 'Documentada en el informe de alta.', relevant: true },
      { id: 'i2', label: 'Riesgo gastrointestinal', result: 'Úlcera previa: alto.', relevant: true },
      { id: 'i3', label: 'Equipo de fútbol', result: 'No pertinente.', relevant: false },
    ],
    questions: [
      { id: 'q1', prompt: '¿Qué consideración es correcta?', options: [opt('a', 'Omeprazol puede reducir la activación de clopidogrel; la gastroprotección sigue siendo necesaria y el prescriptor puede valorar otro IBP', true, 'Balance entre ambas necesidades.'), opt('b', 'Suspender toda gastroprotección', false, 'Paciente de alto riesgo GI.'), opt('c', 'No hay ninguna interacción', false, 'Sí la hay.')] },
    ],
    takeaways: ['Clopidogrel es un profármaco dependiente de CYP2C19.', 'La gastroprotección es importante en pacientes de riesgo.'],
    referenceIds: ['dailymed', 'ema'],
  },
  {
    id: 'caso-11', title: 'Conservación de insulina tras un viaje', level: 1, specialty: 'Endocrinología',
    objective: 'Relacionar condiciones de conservación con la eficacia.',
    patient: { id: 'cp-11', name: 'Joven S. Cárdenas (ficticia)', age: 24, sex: 'F', weightKg: 58, allergies: [], conditions: ['Diabetes tipo 1'], currentMedications: ['insulina-humana'] },
    history: 'Regresó de un viaje a la costa; dejó la insulina en el automóvil varias horas. Desde entonces sus glucemias están más altas.',
    medications: [{ name: 'Insulina humana regular', drugId: 'insulina-humana', regimen: 'Según esquema médico' }],
    labs: [{ name: 'Glucemias capilares', value: '220–280 mg/dL', reference: 'Objetivo individual', flag: 'alto' }],
    infoRequests: [
      { id: 'i1', label: 'Aspecto de la insulina', result: 'Solución que ahora presenta partículas.', relevant: true },
      { id: 'i2', label: 'Técnica de inyección', result: 'Correcta, rota los sitios.', relevant: true },
      { id: 'i3', label: 'Película favorita', result: 'No pertinente.', relevant: false },
    ],
    questions: [
      { id: 'q1', prompt: 'Hipótesis más probable:', options: [opt('a', 'Degradación de la insulina por calor', true, 'Las temperaturas altas degradan la insulina.'), opt('b', 'Resistencia genética repentina', false, 'Improbable.')] },
      { id: 'q2', prompt: 'Actuación:', options: [opt('a', 'No usar ese vial, orientar sobre conservación y comunicar al médico las glucemias', true, 'Correcto.'), opt('b', 'Usar el doble de unidades del mismo vial', false, 'Peligroso.')] },
    ],
    takeaways: ['Las insulinas son termolábiles.', 'Una solución transparente que presenta partículas no debe usarse.'],
    referenceIds: ['dailymed'],
  },
  {
    id: 'caso-12', title: 'Hipotiroidismo y absorción de levotiroxina', level: 2, specialty: 'Endocrinología',
    objective: 'Identificar factores que reducen la absorción de levotiroxina.',
    patient: { id: 'cp-12', name: 'Sra. C. Ruiz (ficticia)', age: 59, sex: 'F', weightKg: 71, allergies: [], conditions: ['Hipotiroidismo', 'Osteopenia', 'Reflujo'], currentMedications: ['levotiroxina', 'omeprazol'] },
    history: 'TSH elevada pese a cumplimiento. Toma levotiroxina con el desayuno junto con un suplemento de calcio (ficticio).',
    medications: [{ name: 'Levotiroxina', drugId: 'levotiroxina', regimen: 'Con el desayuno' }, { name: 'Omeprazol', drugId: 'omeprazol', regimen: 'Diario' }, { name: 'Carbonato de calcio (ficticio)', regimen: 'Con el desayuno' }],
    labs: [{ name: 'TSH', value: '8,9 mUI/L', reference: '0,4–4,0', flag: 'alto' }],
    infoRequests: [
      { id: 'i1', label: 'Horario de tomas', result: 'Todo junto con el desayuno y café.', relevant: true },
      { id: 'i2', label: '¿Cambios de marca recientes?', result: 'No.', relevant: true },
      { id: 'i3', label: 'Signo zodiacal', result: 'No pertinente.', relevant: false },
    ],
    questions: [
      { id: 'q1', multiple: true, prompt: 'Factores que pueden reducir la absorción:', options: [opt('a', 'Tomarla con alimentos y café', true, 'Reduce la absorción.'), opt('b', 'Calcio simultáneo', true, 'Forma complejos.'), opt('c', 'Omeprazol (reducción de acidez)', true, 'Posible efecto.'), opt('d', 'Leer antes de dormir', false, 'Sin relación.')] },
      { id: 'q2', prompt: 'Orientación:', options: [opt('a', 'Explicar la administración en ayunas separada del calcio y comunicar la TSH al médico', true, 'Correcto.'), opt('b', 'Aumentar la dosis por cuenta propia', false, 'Decisión médica.')] },
    ],
    takeaways: ['La levotiroxina tiene margen estrecho y absorción sensible.', 'Separar de calcio, hierro y alimentos.'],
    referenceIds: ['dailymed'],
  },
];

export const CASE_MAP = new Map(CASES.map((c) => [c.id, c]));
