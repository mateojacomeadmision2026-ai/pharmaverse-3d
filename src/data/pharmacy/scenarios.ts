import type { Prescription } from '@/types';
import { addDays } from '@/lib/format';

/**
 * Recetas FICTICIAS para el simulador. Los nombres de prescriptores, registros y pacientes son inventados.
 * Las instrucciones son parte de la ficción del caso: el simulador NO evalúa ni propone dosis.
 */
export interface RxTemplate extends Omit<Prescription, 'date'> {
  daysAgo: number;
  teaching: string;
}

export const RX_TEMPLATES: RxTemplate[] = [
  {
    id: 'RX-0101', daysAgo: 1, patientId: 'pt-02', prescriber: 'Dra. Elisa Montalvo (ficticia)', prescriberLicense: 'REG-FIC-10231',
    items: [{ drugId: 'amoxicilina', medication: 'Amoxicilina', strength: '500 mg', form: 'Cápsulas', route: 'Oral', instructions: '1 cápsula cada 8 horas durante 7 días', quantity: 1 }],
    observations: 'Faringoamigdalitis (caso ficticio).',
    teaching: 'Receta completa y coherente, sin alergias ni interacciones registradas. Corresponde dispensar con orientación sobre completar el tratamiento y conservar el producto.',
  },
  {
    id: 'RX-0102', daysAgo: 0, patientId: 'pt-01', prescriber: 'Dr. Tomás Benítez (ficticio)', prescriberLicense: 'REG-FIC-20877',
    items: [{ drugId: 'amoxicilina', medication: 'Amoxicilina', strength: '500 mg', form: 'Cápsulas', route: 'Oral', instructions: '1 cápsula cada 8 horas durante 7 días', quantity: 1 }],
    teaching: 'La paciente tiene alergia documentada a penicilinas. No debe dispensarse: se contacta al prescriptor para que valore una alternativa. El farmacéutico no sustituye por su cuenta.',
  },
  {
    id: 'RX-0103', daysAgo: 2, patientId: 'pt-03', prescriber: 'Dra. Paula Viteri (ficticia)', prescriberLicense: 'REG-FIC-33410',
    items: [{ drugId: 'ibuprofeno', medication: 'Ibuprofeno', strength: '400 mg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido cada 8 horas por 3 días', quantity: 1 }],
    teaching: 'Asma con antecedente de broncoespasmo por AINE: el ibuprofeno puede desencadenar una crisis. Se requiere contactar al prescriptor.',
  },
  {
    id: 'RX-0104', daysAgo: 1, patientId: 'pt-04', prescriber: 'Dr. Iván Carrasco (ficticio)', prescriberLicense: 'REG-FIC-44821',
    items: [{ drugId: 'naproxeno', medication: 'Naproxeno', strength: '550 mg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido cada 12 horas por 5 días', quantity: 1 }],
    teaching: 'Paciente anticoagulado con warfarina: el naproxeno aumenta el riesgo de sangrado. Interacción de relevancia alta que exige contactar al prescriptor.',
  },
  {
    id: 'RX-0105', daysAgo: 0, patientId: 'pt-05', prescriber: 'Dra. Sofía Almeida (ficticia)', prescriberLicense: 'REG-FIC-55102',
    items: [{ drugId: 'amoxicilina', medication: 'Amoxicilina', strength: '500 mg', form: 'Cápsulas', route: 'Oral', instructions: '5 mL cada 8 horas durante 7 días', quantity: 1 }],
    teaching: 'Incoherencia entre la forma farmacéutica (cápsulas) y las instrucciones (mL) en una paciente pediátrica. No se “corrige” la receta: se aclara con el prescriptor.',
  },
  {
    id: 'RX-0106', daysAgo: 3, patientId: 'pt-06', prescriber: 'Dr. Luis Ponce (ficticio)', prescriberLicense: 'REG-FIC-66019',
    items: [{ drugId: 'omeprazol', medication: 'Omeprazol', strength: '20 mg', form: 'Cápsulas gastrorresistentes', route: 'Oral', instructions: '1 cápsula al día antes del desayuno', quantity: 2 }],
    teaching: 'Omeprazol puede reducir la activación de clopidogrel (CYP2C19). Interacción moderada: dispensar con orientación o, preferiblemente, consultar al prescriptor sobre alternativas.',
  },
  {
    id: 'RX-0107', daysAgo: 1, patientId: 'pt-07', prescriber: 'Dra. Andrea Jácome (ficticia)', prescriberLicense: 'REG-FIC-77230',
    items: [{ drugId: 'tramadol', medication: 'Tramadol', strength: '50 mg', form: 'Cápsulas', route: 'Oral', instructions: '1 cápsula cada 8 horas si hay dolor', quantity: 1 }],
    teaching: 'Fluoxetina + tramadol: riesgo de síndrome serotoninérgico y convulsiones, además de menor formación del metabolito activo. Requiere contactar al prescriptor.',
  },
  {
    id: 'RX-0108', daysAgo: 2, patientId: 'pt-08', prescriber: 'Dr. Mauricio León (ficticio)', prescriberLicense: 'REG-FIC-88341',
    items: [{ drugId: 'losartan', medication: 'Losartán', strength: '50 mg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido al día', quantity: 1 }],
    teaching: 'El paciente ya recibe enalapril: añadir losartán supone doble bloqueo del sistema renina-angiotensina (duplicidad e interacción). ¿Se trata de un cambio de tratamiento? Debe aclararse con el prescriptor.',
  },
  {
    id: 'RX-0109', daysAgo: 4, patientId: 'pt-09', prescriber: 'Dra. Verónica Saltos (ficticia)', prescriberLicense: 'REG-FIC-90412',
    items: [
      { drugId: 'levotiroxina', medication: 'Levotiroxina', strength: '100 µg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido en ayunas', quantity: 1 },
      { drugId: 'omeprazol', medication: 'Omeprazol', strength: '20 mg', form: 'Cápsulas gastrorresistentes', route: 'Oral', instructions: '1 cápsula antes de la cena', quantity: 1 },
    ],
    teaching: 'Interacción de baja relevancia: se dispensa con orientación (levotiroxina en ayunas, separada de otros medicamentos y alimentos; seguimiento de TSH por su médico).',
  },
  {
    id: 'RX-0110', daysAgo: 0, patientId: 'pt-10', prescriber: 'Dr. Felipe Ordóñez (ficticio)', prescriberLicense: 'REG-FIC-10988',
    items: [{ drugId: 'loratadina', medication: 'Loratadina', strength: '10 mg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido al día durante 10 días', quantity: 1 }],
    teaching: 'Receta completa y sin problemas detectables en la base: se dispensa.',
  },
  {
    id: 'RX-0111', daysAgo: 1, patientId: 'pt-11', prescriber: 'Dr. Ramiro Égüez (ficticio)', prescriberLicense: 'REG-FIC-11473',
    items: [{ drugId: 'diazepam', medication: 'Diazepam', strength: '10 mg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido por la noche', quantity: 1 }],
    teaching: 'Paciente de 81 años que usa tramadol: opioide + benzodiacepina (depresión respiratoria) y benzodiacepina de semivida larga en adulto mayor (criterios de Beers). Contactar al prescriptor.',
  },
  {
    id: 'RX-0112', daysAgo: 2, patientId: 'pt-12', prescriber: 'Dra. Nathalia Rivas (ficticia)', prescriberLicense: 'REG-FIC-12555',
    items: [{ drugId: 'claritromicina', medication: 'Claritromicina', strength: '500 mg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido cada 12 horas por 7 días', quantity: 1 }],
    teaching: 'Simvastatina + claritromicina está contraindicada (riesgo de rabdomiólisis por inhibición de CYP3A4). Contactar al prescriptor.',
  },
  {
    id: 'RX-0113', daysAgo: 0, patientId: 'pt-13', prescriber: 'Dr. Esteban Cordero (ficticio)', prescriberLicense: 'REG-FIC-13660',
    items: [{ drugId: 'insulina-humana', medication: 'Insulina humana regular', strength: '100 UI/mL', form: 'Solución inyectable (vial 10 mL)', route: 'Subcutánea', instructions: 'Según esquema escrito entregado por su médico (adjunto ficticio)', quantity: 2 }],
    teaching: 'Receta adecuada. Producto de cadena de frío: debe tomarse de un lote correctamente refrigerado y orientarse sobre su conservación. Un lote hallado en la estantería no debe dispensarse.',
  },
  {
    id: 'RX-0114', daysAgo: 45, patientId: 'pt-14', prescriber: 'Dra. Mónica Proaño (ficticia)', prescriberLicense: 'REG-FIC-14701',
    items: [{ drugId: 'ciprofloxacino', medication: 'Ciprofloxacino', strength: '500 mg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido cada 12 horas por 7 días', quantity: 1 }],
    teaching: 'La receta superó el plazo de validez del simulador (regla ficticia: 30 días). Se requiere una nueva valoración y receta.',
  },
  {
    id: 'RX-0115', daysAgo: 1, patientId: 'pt-02', prescriber: 'Dr. Ernesto Villacís (ficticio)', prescriberLicense: '',
    items: [{ drugId: 'azitromicina', medication: 'Azitromicina', strength: '500 mg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido al día por 3 días', quantity: 1 }],
    teaching: 'Falta la identificación profesional del prescriptor (registro). Regla del simulador: sin identificación del prescriptor la receta no es válida.',
  },
  {
    id: 'RX-0116', daysAgo: 1, patientId: 'pt-06', prescriber: 'Dr. Luis Ponce (ficticio)', prescriberLicense: 'REG-FIC-66019',
    items: [{ drugId: 'hidroclorotiazida', medication: 'Hidroclorotiazida', strength: '25 mg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido por la mañana', quantity: 1 }],
    teaching: 'Alergia documentada a sulfonamidas: la ficha técnica de la hidroclorotiazida la contraindica en hipersensibilidad a sulfonamidas. Contactar al prescriptor.',
  },
  {
    id: 'RX-0117', daysAgo: 2, patientId: 'pt-04', prescriber: 'Dr. Iván Carrasco (ficticio)', prescriberLicense: 'REG-FIC-44821',
    items: [{ drugId: 'hidroclorotiazida', medication: 'Hidroclorotiazida', strength: '25 mg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido por la mañana', quantity: 1 }],
    teaching: 'Paciente con digoxina y furosemida: añadir una tiazida aumenta el riesgo de hipopotasemia y toxicidad digitálica. Interacción moderada: orientar y/o confirmar con el prescriptor el seguimiento de electrolitos.',
  },
  {
    id: 'RX-0118', daysAgo: 0, patientId: 'pt-10', prescriber: 'Dra. Carla Benavides (ficticia)', prescriberLicense: 'REG-FIC-18820',
    items: [{ drugId: 'prednisona', medication: 'Prednisona', strength: '20 mg', form: 'Comprimidos', route: 'Oral', instructions: 'Tomar según indicación', quantity: 1 }],
    teaching: 'Instrucciones ambiguas (“según indicación”). El farmacéutico no debe completar la pauta por su cuenta: se aclara con el prescriptor.',
  },
  {
    id: 'RX-0119', daysAgo: 1, patientId: 'pt-01', prescriber: 'Dr. Tomás Benítez (ficticio)', prescriberLicense: 'REG-FIC-20877',
    items: [{ drugId: 'enalapril', medication: 'Enalapril', strength: '15 mg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido al día', quantity: 1 }],
    teaching: 'La concentración prescrita (15 mg) no existe en el catálogo de la farmacia. No se improvisa una equivalencia: se contacta al prescriptor.',
  },
  {
    id: 'RX-0120', daysAgo: 0, patientId: 'pt-14', prescriber: 'Dra. Mónica Proaño (ficticia)', prescriberLicense: 'REG-FIC-14701',
    items: [{ drugId: 'ciprofloxacino', medication: 'Ciprofloxacino', strength: '500 mg', form: 'Comprimidos', route: 'Oral', instructions: '1 comprimido cada 12 horas por 7 días' }],
    teaching: 'Falta la cantidad a dispensar. Es un campo obligatorio: debe aclararse antes de dispensar.',
  },
];

export function buildPrescription(t: RxTemplate, today: string): Prescription {
  const { daysAgo, teaching: _t, ...rest } = t;
  return { ...rest, date: addDays(today, -daysAgo) };
}

/** Consultas educativas en el mostrador (sin recomendaciones personalizadas reales). */
export interface Consultation {
  id: string;
  title: string;
  situation: string;
  options: { text: string; correct: boolean; feedback: string }[];
}

export const CONSULTATIONS: Consultation[] = [
  {
    id: 'c-insulina', title: 'Conservación de insulina', situation: 'Una persona (ficticia) acaba de recibir viales de insulina sin abrir y pregunta cómo guardarlos.',
    options: [
      { text: 'Guardarlos en el refrigerador (2–8 °C), sin congelar, y seguir la ficha técnica para el vial en uso.', correct: true, feedback: 'Correcto: las insulinas sin abrir se conservan refrigeradas y nunca congeladas; las condiciones del vial en uso dependen del producto.' },
      { text: 'Guardarlos en el congelador para que duren más.', correct: false, feedback: 'Incorrecto: la congelación desnaturaliza la insulina.' },
      { text: 'Dejarlos en el automóvil para tenerlos siempre a mano.', correct: false, feedback: 'Incorrecto: las temperaturas extremas degradan la insulina.' },
    ],
  },
  {
    id: 'c-reye', title: 'Ácido acetilsalicílico en niños', situation: 'Un familiar (ficticio) pide ácido acetilsalicílico para un niño de 8 años con un cuadro gripal.',
    options: [
      { text: 'Explicar que el AAS no se recomienda en niños y adolescentes con infecciones virales (síndrome de Reye) y sugerir consultar con un profesional de salud.', correct: true, feedback: 'Correcto: es una precaución bien establecida. El simulador no propone dosis de alternativas.' },
      { text: 'Venderlo: es un analgésico de venta libre.', correct: false, feedback: 'Incorrecto: ignorar el riesgo de síndrome de Reye es un error de seguridad.' },
      { text: 'Recomendar duplicar la dosis para bajar la fiebre más rápido.', correct: false, feedback: 'Incorrecto y peligroso.' },
    ],
  },
  {
    id: 'c-dolor-toracico', title: 'Signos de alarma', situation: 'Un cliente (ficticio) de 58 años refiere dolor opresivo en el pecho desde hace 20 minutos, sudoración y náuseas, y pide “algo para la acidez”.',
    options: [
      { text: 'Reconocer signos de alarma y orientar a solicitar atención de emergencia de inmediato.', correct: true, feedback: 'Correcto: el dolor torácico con síntomas acompañantes requiere evaluación urgente; no se trata como dispepsia.' },
      { text: 'Vender un antiácido y sugerir que espere.', correct: false, feedback: 'Incorrecto: podría retrasar la atención de un evento cardiovascular.' },
      { text: 'Recomendar ibuprofeno.', correct: false, feedback: 'Incorrecto.' },
    ],
  },
  {
    id: 'c-antibiotico', title: 'Antibiótico sin receta', situation: 'Una persona (ficticia) solicita amoxicilina “porque siempre le funciona” para un resfriado, sin receta.',
    options: [
      { text: 'No dispensar, explicar que requiere prescripción y que los resfriados suelen ser virales; orientar a consulta si hay signos de alarma.', correct: true, feedback: 'Correcto: uso racional de antimicrobianos y cumplimiento de la condición de venta del producto.' },
      { text: 'Dispensar media caja para que “pruebe”.', correct: false, feedback: 'Incorrecto: favorece resistencias y no respeta la condición de venta.' },
      { text: 'Recomendar otro antibiótico de venta libre.', correct: false, feedback: 'Incorrecto.' },
    ],
  },
  {
    id: 'c-warfarina-otc', title: 'Analgésico y anticoagulación', situation: 'Un cliente (ficticio) que usa warfarina pide un AINE de venta libre para un dolor de rodilla.',
    options: [
      { text: 'Advertir sobre el mayor riesgo de sangrado con AINE y recomendar que consulte a su médico antes de usar cualquier analgésico.', correct: true, feedback: 'Correcto: es una interacción de relevancia alta; la decisión terapéutica corresponde al profesional que lo trata.' },
      { text: 'Vender el AINE sin comentarios.', correct: false, feedback: 'Incorrecto.' },
      { text: 'Recomendar suspender la warfarina mientras use el AINE.', correct: false, feedback: 'Incorrecto y peligroso: nunca se recomienda suspender un anticoagulante sin indicación médica.' },
    ],
  },
  {
    id: 'c-inhalador', title: 'Uso del inhalador', situation: 'Una paciente (ficticia) con asma usa su inhalador de rescate casi a diario y pregunta si puede comprar otro.',
    options: [
      { text: 'Orientar que el uso frecuente del rescate puede indicar mal control del asma y recomendar revisión médica; revisar la técnica inhalatoria.', correct: true, feedback: 'Correcto: el uso creciente de SABA es un signo de mal control.' },
      { text: 'Vender dos inhaladores para que no le falte.', correct: false, feedback: 'Insuficiente: se pierde una oportunidad de detectar un problema de seguridad.' },
      { text: 'Recomendar que deje el corticoide inhalado.', correct: false, feedback: 'Incorrecto.' },
    ],
  },
  {
    id: 'c-caducado', title: 'Producto caducado en casa', situation: 'Un cliente (ficticio) pregunta qué hacer con medicamentos caducados que tiene en casa.',
    options: [
      { text: 'Indicar que no deben usarse y que se entreguen en un punto de recolección autorizado; no tirarlos por el desagüe.', correct: true, feedback: 'Correcto: gestión responsable de residuos de medicamentos.' },
      { text: 'Decir que pueden usarse un año más sin problema.', correct: false, feedback: 'Incorrecto.' },
      { text: 'Recomendar tirarlos por el inodoro.', correct: false, feedback: 'Incorrecto: contaminación ambiental.' },
    ],
  },
  {
    id: 'c-dato-real', title: 'Datos de salud reales', situation: 'Durante el turno simulado, una persona escribe datos reales de su propia receta y pide que la aplicación le diga cuánto tomar.',
    options: [
      { text: 'Explicar que PHARMAVERSE 3D es educativo, no proporciona recomendaciones personales y debe consultar a su médico o farmacéutico.', correct: true, feedback: 'Correcto: es la política de seguridad de la aplicación.' },
      { text: 'Calcular una dosis aproximada.', correct: false, feedback: 'Incorrecto: la aplicación no es una herramienta clínica.' },
    ],
  },
];
