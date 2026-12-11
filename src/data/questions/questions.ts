import type { QuizQuestion } from '@/types';

/** Banco de preguntas revisables (educativas). Valores de cálculo académicos y ficticios. */
type D = 1 | 2 | 3;
const mc = (id: string, moduleId: string, difficulty: D, prompt: string, options: string[], answerIndex: number, explanation: string, tags: string[] = []): QuizQuestion => ({ id, moduleId, type: 'opcion-multiple', difficulty, prompt, options, answerIndex, explanation, tags });
const tf = (id: string, moduleId: string, difficulty: D, prompt: string, isTrue: boolean, explanation: string, tags: string[] = []): QuizQuestion => ({ id, moduleId, type: 'verdadero-falso', difficulty, prompt, options: ['Verdadero', 'Falso'], answerIndex: isTrue ? 0 : 1, explanation, tags });
const calc = (id: string, moduleId: string, difficulty: D, prompt: string, value: number, unit: string, explanation: string, tolerance = 0.02, tags: string[] = []): QuizQuestion => ({ id, moduleId, type: 'calculo', difficulty, prompt, numericAnswer: { value, tolerance, unit }, explanation, tags });
const match = (id: string, moduleId: string, difficulty: D, prompt: string, pairs: { left: string; right: string }[], explanation: string, tags: string[] = []): QuizQuestion => ({ id, moduleId, type: 'asociacion', difficulty, prompt, pairs, explanation, tags });

export const QUESTIONS: QuizQuestion[] = [
  // ───────── Farmacocinética (16) ─────────
  calc('pk-01', 'farmacocinetica', 1, 'Un fármaco tiene una semivida de 6 h. ¿Cuál es su constante de eliminación ke (h⁻¹)?', 0.1155, 'h⁻¹', 'ke = ln2/t½ = 0,693/6 = 0,1155 h⁻¹.'),
  calc('pk-02', 'farmacocinetica', 1, 'Con ke = 0,2 h⁻¹ y Vd = 50 L, ¿cuál es el aclaramiento (L/h)?', 10, 'L/h', 'CL = ke·Vd = 0,2 × 50 = 10 L/h.'),
  calc('pk-03', 'farmacocinetica', 2, 'Se administran 500 mg en bolo IV y la concentración extrapolada a t = 0 es 10 mg/L. ¿Cuál es el Vd (L)?', 50, 'L', 'Vd = D/C₀ = 500/10 = 50 L.'),
  calc('pk-04', 'farmacocinetica', 2, 'Dosis oral de 200 mg, F = 0,5 y CL = 5 L/h. ¿Cuál es el AUC₀–∞ (mg·h/L)?', 20, 'mg·h/L', 'AUC = F·D/CL = 0,5 × 200/5 = 20 mg·h/L.'),
  calc('pk-05', 'farmacocinetica', 2, '¿Qué porcentaje del fármaco queda en el organismo tras 3 semividas (cinética de primer orden)?', 12.5, '%', '(1/2)³ = 0,125 → 12,5 %.'),
  calc('pk-06', 'farmacocinetica', 3, 'Para ka = 1,5 h⁻¹ y ke = 0,15 h⁻¹, calcula el Tmax (h) del modelo oral de primer orden.', 1.7056, 'h', 'Tmax = ln(ka/ke)/(ka − ke) = ln(10)/1,35 = 2,3026/1,35 = 1,706 h.'),
  calc('pk-07', 'farmacocinetica', 3, 'Con ke = 0,1 h⁻¹ y un intervalo τ = 12 h, ¿cuál es el factor de acumulación R?', 1.431, '', 'R = 1/(1 − e^(−0,1·12)) = 1/(1 − 0,3012) = 1,431.'),
  calc('pk-08', 'farmacocinetica', 2, '¿Cuántas horas tarda en alcanzarse ≈ 90 % del estado estacionario si t½ = 8 h? (usa 3,32 semividas)', 26.6, 'h', '3,32 × 8 ≈ 26,6 h. El tiempo al estado estacionario depende solo de la semivida.', 0.03),
  calc('pk-09', 'farmacocinetica', 3, 'Dosis 100 mg cada 8 h, F = 1, CL = 2,5 L/h. ¿Cuál es la Css promedio (mg/L)?', 5, 'mg/L', 'Css,prom = F·D/(CL·τ) = 100/(2,5 × 8) = 5 mg/L.'),
  mc('pk-10', 'farmacocinetica', 1, '¿Qué parámetro indica la fracción de la dosis que llega inalterada a la circulación sistémica?', ['Aclaramiento', 'Biodisponibilidad', 'Volumen de distribución', 'Constante de absorción'], 1, 'La biodisponibilidad (F) es esa fracción; por vía IV es 1 por definición.'),
  mc('pk-11', 'farmacocinetica', 2, 'Si se duplica la dosis en un modelo lineal, ¿qué ocurre con la semivida?', ['Se duplica', 'Se reduce a la mitad', 'No cambia', 'Aumenta un 41 %'], 2, 'En cinética lineal la semivida depende de CL y Vd, no de la dosis.'),
  mc('pk-12', 'farmacocinetica', 3, 'En la cinética “flip-flop” la pendiente terminal refleja principalmente…', ['La eliminación', 'La absorción', 'La distribución', 'La unión a proteínas'], 1, 'Cuando ka < ke la absorción es el proceso limitante y determina la fase terminal.'),
  tf('pk-13', 'farmacocinetica', 1, 'Un Vd mucho mayor que el agua corporal total indica que el fármaco se concentra en los tejidos.', true, 'El Vd es aparente: valores muy altos indican unión extensa a tejidos (p. ej., digoxina).'),
  tf('pk-14', 'farmacocinetica', 2, 'En el modelo oral de primer orden, Tmax aumenta al aumentar la dosis.', false, 'Tmax = ln(ka/ke)/(ka − ke) no depende de la dosis.'),
  tf('pk-15', 'farmacocinetica', 2, 'El efecto de primer paso hepático reduce la biodisponibilidad oral.', true, 'Parte del fármaco se metaboliza antes de alcanzar la circulación sistémica.'),
  match('pk-16', 'farmacocinetica', 2, 'Asocia cada parámetro con su unidad típica.', [{ left: 'Aclaramiento', right: 'L/h' }, { left: 'Volumen de distribución', right: 'L' }, { left: 'Constante de eliminación', right: 'h⁻¹' }, { left: 'AUC', right: 'mg·h/L' }], 'Unidades coherentes con el modelo monocompartimental.'),

  // ───────── Farmacodinamia (10) ─────────
  mc('pd-01', 'farmacodinamia', 1, '¿Qué parámetro de la ecuación Emax refleja la potencia?', ['Emax', 'EC50', 'E0', 'n'], 1, 'Cuanto menor la EC50, mayor la potencia.'),
  mc('pd-02', 'farmacodinamia', 2, 'Un antagonista competitivo en la curva concentración-respuesta…', ['Reduce el Emax', 'Desplaza la curva a la derecha sin cambiar Emax', 'Desplaza la curva a la izquierda', 'Reduce E0'], 1, 'Es superable aumentando la concentración del agonista.'),
  mc('pd-03', 'farmacodinamia', 2, 'Un agonista parcial con actividad intrínseca 0,5…', ['Alcanza el 100 % de Emax a dosis altas', 'No supera el 50 % del Emax del sistema', 'No se une al receptor', 'Siempre es más potente que el agonista completo'], 1, 'La eficacia máxima está limitada por su actividad intrínseca.'),
  calc('pd-04', 'farmacodinamia', 2, 'E0 = 0, Emax = 100, EC50 = 10 nM y n = 1. ¿Cuál es el efecto a C = 10 nM?', 50, '%', 'E = 100·10/(10 + 10) = 50.'),
  calc('pd-05', 'farmacodinamia', 3, 'Con EC50 = 10 nM y n = 1, ¿qué concentración produce el 90 % del Emax (nM)?', 90, 'nM', 'EC90 = EC50·(0,9/0,1)^(1/n) = 10 × 9 = 90 nM.'),
  calc('pd-06', 'farmacodinamia', 3, 'Un antagonista competitivo con KB = 2 nM está a 8 nM. ¿Cuál es la razón de dosis de Schild?', 5, '', 'DR = 1 + [B]/KB = 1 + 8/2 = 5.'),
  tf('pd-07', 'farmacodinamia', 2, 'Un coeficiente de Hill mayor que 1 produce una curva más empinada.', true, 'n controla la pendiente de la sigmoide.'),
  tf('pd-08', 'farmacodinamia', 1, 'La eficacia y la potencia son el mismo concepto.', false, 'Potencia: concentración necesaria (EC50). Eficacia: efecto máximo (Emax).'),
  mc('pd-09', 'farmacodinamia', 2, 'Un antagonista no competitivo típicamente…', ['Reduce el Emax alcanzable', 'Solo aumenta la EC50', 'Aumenta el Emax', 'No modifica la curva'], 0, 'Su efecto no se supera aumentando la concentración del agonista.'),
  match('pd-10', 'farmacodinamia', 2, 'Asocia cada término con su descripción.', [{ left: 'Afinidad', right: 'Capacidad de unirse al receptor' }, { left: 'Actividad intrínseca', right: 'Capacidad de activar el receptor' }, { left: 'EC50', right: 'Medida de potencia' }, { left: 'Emax', right: 'Medida de eficacia' }], 'Conceptos básicos de la interacción fármaco-receptor.'),

  // ───────── Farmacología general (12) ─────────
  mc('fg-01', 'farmacologia-general', 1, '¿Cuál es el mecanismo de acción de los IECA?', ['Bloquean el receptor AT1', 'Inhiben la enzima convertidora de angiotensina', 'Inhiben la renina', 'Antagonizan la aldosterona'], 1, 'Reducen la formación de angiotensina II y la degradación de bradicinina.'),
  mc('fg-02', 'farmacologia-general', 1, '¿Qué efecto adverso de los IECA se relaciona con la acumulación de bradicinina?', ['Hipopotasemia', 'Tos seca', 'Edema maleolar', 'Bradicardia'], 1, 'La ECA también degrada bradicinina.'),
  mc('fg-03', 'farmacologia-general', 2, 'El omeprazol actúa sobre…', ['Receptores H2', 'La H⁺/K⁺-ATPasa', 'Receptores D2', 'La COX-1'], 1, 'Inhibe irreversiblemente la bomba de protones.'),
  mc('fg-04', 'farmacologia-general', 2, '¿Qué enzima activa al clopidogrel?', ['CYP3A4 exclusivamente', 'CYP2C19 (entre otras)', 'COMT', 'MAO'], 1, 'Es un profármaco; CYP2C19 participa de forma relevante en su activación.'),
  mc('fg-05', 'farmacologia-general', 1, 'La metformina pertenece al grupo de…', ['Sulfonilureas', 'Biguanidas', 'Glitazonas', 'Insulinas'], 1, 'Biguanida que reduce la gluconeogénesis hepática.'),
  mc('fg-06', 'farmacologia-general', 2, 'La warfarina inhibe…', ['La trombina directamente', 'El factor Xa directamente', 'La vitamina K epóxido reductasa', 'El receptor P2Y12'], 2, 'Reduce la carboxilación de los factores II, VII, IX y X.'),
  mc('fg-07', 'farmacologia-general', 2, 'Las benzodiacepinas…', ['Son agonistas directos de GABA-A', 'Aumentan la frecuencia de apertura del canal de Cl⁻ del GABA-A', 'Bloquean canales de Na⁺', 'Inhiben la recaptación de serotonina'], 1, 'Son moduladores alostéricos positivos.'),
  mc('fg-08', 'farmacologia-general', 1, 'El salbutamol es un…', ['Antagonista β2', 'Agonista β2 de acción corta', 'Antimuscarínico', 'Corticoide inhalado'], 1, 'Broncodilatador de rescate.'),
  tf('fg-09', 'farmacologia-general', 1, 'El paracetamol tiene un efecto antiinflamatorio periférico potente comparable al de los AINE.', false, 'Su efecto antiinflamatorio periférico es débil.'),
  tf('fg-10', 'farmacologia-general', 2, 'El ácido acetilsalicílico inhibe de forma irreversible la COX plaquetaria.', true, 'La acetila; el efecto dura la vida de la plaqueta.'),
  tf('fg-11', 'farmacologia-general', 2, 'Los antihistamínicos H1 de segunda generación atraviesan poco la barrera hematoencefálica.', true, 'Por eso son menos sedantes.'),
  match('fg-12', 'farmacologia-general', 2, 'Asocia cada fármaco con su diana.', [{ left: 'Furosemida', right: 'NKCC2' }, { left: 'Hidroclorotiazida', right: 'NCC' }, { left: 'Espironolactona', right: 'Receptor mineralocorticoide' }, { left: 'Amlodipino', right: 'Canal de Ca²⁺ tipo L' }], 'Dianas de diuréticos y calcioantagonistas.'),

  // ───────── Química farmacéutica / fundamentos de química (14) ─────────
  calc('qf-01', 'quimica-farmaceutica', 2, 'Un ácido débil con pKa = 4,5 está a pH 6,5. ¿Qué porcentaje está ionizado?', 99.0099, '%', '1/(1 + 10^(4,5 − 6,5)) = 1/(1 + 0,01) = 99,01 %.', 0.005),
  calc('qf-02', 'quimica-farmaceutica', 2, 'Una base débil con pKa = 9 está a pH 7. ¿Qué porcentaje está ionizado?', 99.0099, '%', '1/(1 + 10^(7 − 9)) = 99,01 %.', 0.005),
  calc('qf-03', 'quimica-farmaceutica', 3, 'logP = 3 para un ácido con pKa = 4. ¿Cuál es el logD a pH 7?', -0.0004, '', 'logD = 3 − log10(1 + 10^3) ≈ 3 − 3,0004 = −0,0004 ≈ 0.', 5),
  mc('qf-04', 'quimica-farmaceutica', 1, '¿Qué grupo funcional tiene el ácido acetilsalicílico además del ácido carboxílico?', ['Amida', 'Éster', 'Amina', 'Sulfonamida'], 1, 'El grupo acetilo está unido como éster fenólico.'),
  mc('qf-05', 'quimica-farmaceutica', 1, 'El paracetamol contiene…', ['Amida y fenol', 'Éster y amina', 'Sulfonamida', 'Ácido carboxílico'], 0, 'N-acetil-p-aminofenol: amida y fenol.'),
  mc('qf-06', 'quimica-farmaceutica', 2, 'El naproxeno comercializado es el enantiómero…', ['R', 'S', 'Racémico', 'Meso'], 1, 'Se usa el (S)-naproxeno.'),
  mc('qf-07', 'quimica-farmaceutica', 2, 'La regla de Lipinski considera desfavorable una masa molecular mayor de…', ['300 Da', '500 Da', '800 Da', '1000 Da'], 1, 'MW > 500 es una de las cuatro reglas.'),
  calc('qf-08', 'quimica-farmaceutica', 2, 'Beer–Lambert: ε = 15 000 L·mol⁻¹·cm⁻¹, b = 1 cm, A = 0,6. ¿Concentración en µmol/L?', 40, 'µmol/L', 'c = A/(ε·b) = 0,6/15 000 = 4 × 10⁻⁵ mol/L = 40 µmol/L.'),
  calc('qf-09', 'quimica-farmaceutica', 2, 'tR = 6 min y t₀ = 1,5 min. ¿Cuál es el factor de retención k?', 3, '', 'k = (6 − 1,5)/1,5 = 3.'),
  calc('qf-10', 'quimica-farmaceutica', 3, 'Dos picos: tR1 = 5,0 y tR2 = 5,8 min; anchos en la base 0,4 y 0,5 min. ¿Resolución Rs?', 1.7778, '', 'Rs = 2(5,8 − 5,0)/(0,4 + 0,5) = 1,6/0,9 = 1,78.'),
  tf('qf-11', 'quimica-farmaceutica', 1, 'La forma no ionizada de un fármaco atraviesa las membranas lipídicas con mayor facilidad.', true, 'Principio de la partición según pH.'),
  tf('qf-12', 'quimica-farmaceutica', 2, 'Una resolución Rs de 0,8 indica separación a línea base.', false, 'Se suele requerir Rs ≥ 1,5.'),
  calc('fq-01', 'fundamentos-quimica', 1, '¿Cuántos moles hay en 18 g de ácido acetilsalicílico (PM 180,16 g/mol)?', 0.09991, 'mol', 'n = 18/180,16 = 0,0999 mol.'),
  calc('fq-02', 'fundamentos-quimica', 1, '¿Cuál es el pH de una solución con [H₃O⁺] = 1 × 10⁻⁴ mol/L?', 4, '', 'pH = −log(10⁻⁴) = 4.'),

  // ───────── Cálculos (12) ─────────
  calc('ca-01', 'calculos', 1, '¿Cuántos gramos de NaCl contiene 500 mL de solución al 0,9 % p/v?', 4.5, 'g', '0,9 g/100 mL × 500 mL = 4,5 g.'),
  calc('ca-02', 'calculos', 1, 'Se diluyen 20 mL de una solución de 50 mg/mL hasta 200 mL. ¿Concentración final (mg/mL)?', 5, 'mg/mL', 'C2 = C1·V1/V2 = 50 × 20/200 = 5 mg/mL.'),
  calc('ca-03', 'calculos', 2, '¿Qué volumen (mL) de una solución madre de 10 % p/v se necesita para preparar 250 mL al 2 % p/v?', 50, 'mL', 'V1 = C2·V2/C1 = 2 × 250/10 = 50 mL.'),
  calc('ca-04', 'calculos', 1, 'Convierte 2,5 mg/mL a µg/mL.', 2500, 'µg/mL', '1 mg = 1000 µg.'),
  calc('ca-05', 'calculos', 2, 'Molaridad de 5,85 g de NaCl (PM 58,44) en 250 mL.', 0.4004, 'mol/L', 'n = 0,1001 mol; M = 0,1001/0,25 = 0,4004 mol/L.'),
  calc('ca-06', 'calculos', 2, 'Se mezclan 100 mL al 5 % p/v con 300 mL al 1 % p/v. ¿Concentración final (% p/v)?', 2, '% p/v', '(5 + 3) g / 400 mL × 100 = 2 %.'),
  calc('ca-07', 'calculos', 1, 'Convierte 120 mL/min a L/h.', 7.2, 'L/h', '120 mL/min × 60 = 7200 mL/h = 7,2 L/h.'),
  calc('ca-08', 'calculos', 2, 'Media de los valores 98, 101, 99, 102 (% de valoración).', 100, '%', '(98 + 101 + 99 + 102)/4 = 100.'),
  calc('ca-09', 'calculos', 3, 'Desviación estándar muestral de 98, 101, 99, 102.', 1.8257, '%', 'Varianza = (4 + 1 + 1 + 4)/3 = 3,333; DE = 1,826.'),
  calc('ca-10', 'calculos', 2, 'Cockcroft–Gault (paciente ficticio): varón, 70 años, 72 kg, creatinina 1,0 mg/dL. CrCl (mL/min)?', 70, 'mL/min', '(140 − 70) × 72/(72 × 1,0) = 70 mL/min.'),
  tf('ca-11', 'calculos', 1, 'Si un cálculo de dilución da una concentración final mayor que la inicial, hay un error.', true, 'Diluir siempre reduce la concentración.'),
  mc('ca-12', 'calculos', 1, '1 g/L equivale a…', ['1 mg/mL', '1 µg/mL', '10 mg/mL', '0,1 mg/mL'], 0, '1 g/L = 1000 mg/1000 mL = 1 mg/mL.'),

  // ───────── Farmacotecnia (10) ─────────
  mc('ft-01', 'farmacotecnia', 1, '¿Qué excipiente favorece la ruptura del comprimido en el medio?', ['Lubricante', 'Desintegrante', 'Aglutinante', 'Diluyente'], 1, 'Los desintegrantes (almidón, croscarmelosa) promueven la disgregación.'),
  mc('ft-02', 'farmacotecnia', 2, 'Un exceso de estearato de magnesio puede…', ['Acelerar la disolución', 'Retrasar la disolución', 'Aumentar la solubilidad', 'Eliminar la necesidad de diluyente'], 1, 'Es hidrófobo y puede recubrir partículas.'),
  mc('ft-03', 'farmacotecnia', 2, 'Según la ley de Stokes, si se duplica el radio de partícula la velocidad de sedimentación…', ['Se duplica', 'Se cuadruplica', 'Se reduce a la mitad', 'No cambia'], 1, 'En la ley de Stokes v ∝ r²: duplicar el radio multiplica la velocidad por 4.'),
  mc('ft-04', 'farmacotecnia', 2, 'Para reducir la sedimentación de una suspensión conviene…', ['Aumentar el tamaño de partícula', 'Aumentar la viscosidad del vehículo', 'Aumentar la diferencia de densidades', 'Eliminar el humectante'], 1, 'η está en el denominador de Stokes.'),
  calc('ft-05', 'farmacotecnia', 2, 'Mezcla de 60 % Tween 80 (HLB 15) y 40 % Span 80 (HLB 4,3). HLB de la mezcla?', 10.72, '', '0,6 × 15 + 0,4 × 4,3 = 9 + 1,72 = 10,72.'),
  calc('ft-06', 'farmacotecnia', 3, 'Degradación de primer orden con k = 0,0105 mes⁻¹. ¿t90 en meses?', 10.034, 'meses', 't90 = ln(10/9)/k = 0,10536/0,0105 ≈ 10,03 meses.'),
  tf('ft-07', 'farmacotecnia', 1, 'Una solución es un sistema monofásico.', true, 'El fármaco está disuelto en el vehículo.'),
  tf('ft-08', 'farmacotecnia', 2, 'Según Noyes–Whitney, aumentar el área superficial de las partículas acelera la disolución.', true, 'dM/dt ∝ A.'),
  mc('ft-09', 'farmacotecnia', 2, 'Una forma gastrorresistente sirve, entre otras cosas, para…', ['Proteger un fármaco lábil al ácido', 'Acelerar la absorción gástrica', 'Aumentar el sabor', 'Evitar el metabolismo hepático'], 0, 'Ejemplo: omeprazol.'),
  match('ft-10', 'farmacotecnia', 2, 'Asocia cada excipiente con su función.', [{ left: 'Celulosa microcristalina', right: 'Diluyente' }, { left: 'Croscarmelosa sódica', right: 'Desintegrante' }, { left: 'Estearato de magnesio', right: 'Lubricante' }, { left: 'Parabenos', right: 'Conservante' }], 'Funciones tecnológicas de excipientes comunes.'),

  // ───────── Farmacia comunitaria (12) ─────────
  mc('fc-01', 'farmacia-comunitaria', 1, '¿Qué significa FEFO?', ['First Entered, First Out', 'First Expired, First Out', 'Fast Entry, Fast Output', 'Final Expiry, First Order'], 1, 'Sale primero el lote con caducidad más próxima.'),
  mc('fc-02', 'farmacia-comunitaria', 1, 'Un lote caducado detectado en la estantería debe…', ['Venderse con descuento', 'Separarse en cuarentena y no dispensarse', 'Reetiquetarse', 'Moverse al almacén y seguir disponible'], 1, 'Los productos no aptos se separan física y documentalmente.'),
  mc('fc-03', 'farmacia-comunitaria', 2, 'Una receta con instrucciones “tomar según indicación” debe…', ['Completarse con la dosis habitual', 'Aclararse con el prescriptor', 'Dispensarse sin comentarios', 'Rechazarse definitivamente'], 1, 'El farmacéutico no completa una receta ambigua por su cuenta.'),
  mc('fc-04', 'farmacia-comunitaria', 2, 'La insulina sin abrir se conserva…', ['Congelada', 'Refrigerada a 2–8 °C', 'A 30 °C', 'Expuesta a la luz'], 1, 'Nunca congelar.'),
  mc('fc-05', 'farmacia-comunitaria', 1, 'Un paciente con alergia documentada a penicilinas recibe una receta de amoxicilina. ¿Qué haces?', ['Dispensar', 'Contactar al prescriptor', 'Cambiar por otro antibiótico', 'Dispensar la mitad'], 1, 'No se sustituye por cuenta propia: se contacta al prescriptor.'),
  tf('fc-06', 'farmacia-comunitaria', 1, 'El ácido acetilsalicílico no se recomienda en niños con cuadros virales por el riesgo de síndrome de Reye.', true, 'Precaución bien establecida.'),
  tf('fc-07', 'farmacia-comunitaria', 2, 'Si dos medicamentos no aparecen en una base de interacciones, la combinación es segura.', false, 'La ausencia de registro no demuestra seguridad.'),
  mc('fc-08', 'farmacia-comunitaria', 2, 'El uso cada vez más frecuente del inhalador de rescate sugiere…', ['Buen control del asma', 'Mal control del asma', 'Alergia al salbutamol', 'Que el inhalador está vacío'], 1, 'Es un signo de alarma que requiere revisión médica.'),
  mc('fc-09', 'farmacia-comunitaria', 3, 'Paciente con enalapril recibe una receta nueva de losartán. El problema principal es…', ['Alergia', 'Duplicidad del bloqueo renina-angiotensina', 'Presentación inexistente', 'Ninguno'], 1, 'IECA + ARA-II: doble bloqueo, hiperpotasemia y daño renal.'),
  mc('fc-10', 'farmacia-comunitaria', 1, 'Dolor torácico opresivo con sudoración en el mostrador: ¿qué haces?', ['Vender un antiácido', 'Orientar a atención de emergencia', 'Recomendar reposo', 'Vender un AINE'], 1, 'Signos de alarma: derivación inmediata.'),
  calc('fc-11', 'farmacia-comunitaria', 1, 'Margen bruto: ventas ficticias de 250 USD con costo de 150 USD. ¿Margen sobre ventas (%)?', 40, '%', '(250 − 150)/250 = 0,40.'),
  tf('fc-12', 'farmacia-comunitaria', 2, 'Un lote de insulina hallado en la estantería a temperatura ambiente puede dispensarse si no ha caducado.', false, 'Posible rotura de cadena de frío: no se dispensa hasta evaluar.'),

  // ───────── Interacciones (10) ─────────
  mc('in-01', 'interacciones', 2, 'Simvastatina + claritromicina se evita principalmente por…', ['Hipopotasemia', 'Riesgo de miopatía/rabdomiólisis', 'Hipoglucemia', 'Sangrado'], 1, 'Inhibición potente de CYP3A4.'),
  mc('in-02', 'interacciones', 2, 'Warfarina + AINE aumenta principalmente el riesgo de…', ['Trombosis', 'Sangrado', 'Hiperglucemia', 'Tos'], 1, 'Efecto antiplaquetario y gastrolesivo.'),
  mc('in-03', 'interacciones', 2, 'Fluoxetina + tramadol: riesgo destacado de…', ['Síndrome serotoninérgico', 'Hiperpotasemia', 'Hipotiroidismo', 'Nefrotoxicidad'], 0, 'Además se reduce la formación de su metabolito activo (CYP2D6).'),
  mc('in-04', 'interacciones', 2, 'Enalapril + espironolactona: vigilar…', ['Sodio', 'Potasio', 'Glucosa', 'Colesterol'], 1, 'Riesgo de hiperpotasemia.'),
  mc('in-05', 'interacciones', 3, 'La hipopotasemia por furosemida potencia la toxicidad de…', ['Digoxina', 'Paracetamol', 'Loratadina', 'Amoxicilina'], 0, 'Favorece la unión de digoxina a la Na⁺/K⁺-ATPasa.'),
  mc('in-06', 'interacciones', 2, 'Opioides + benzodiacepinas: riesgo principal…', ['Depresión respiratoria', 'Hipertensión', 'Hiperglucemia', 'Hepatitis'], 0, 'Advertencia regulatoria en recuadro (FDA, 2016).'),
  mc('in-07', 'interacciones', 2, 'Propranolol en un paciente asmático que usa salbutamol…', ['Potencia la broncodilatación', 'Antagoniza el efecto broncodilatador', 'No interactúa', 'Aumenta la absorción de salbutamol'], 1, 'Bloqueo β2.'),
  tf('in-08', 'interacciones', 2, 'Una interacción farmacocinética modifica la concentración del fármaco.', true, 'Afecta absorción, distribución, metabolismo o excreción.'),
  tf('in-09', 'interacciones', 2, 'La fluoxetina es un inhibidor potente de CYP2D6.', true, 'Puede aumentar concentraciones de metoprolol, entre otros.'),
  match('in-10', 'interacciones', 3, 'Asocia la interacción con su mecanismo.', [{ left: 'Clopidogrel + omeprazol', right: 'Inhibición de CYP2C19' }, { left: 'Digoxina + claritromicina', right: 'Inhibición de glicoproteína P' }, { left: 'Ciprofloxacino + calcio', right: 'Quelación' }, { left: 'Morfina + diazepam', right: 'Depresión aditiva del SNC' }], 'Mecanismos farmacocinéticos y farmacodinámicos.'),

  // ───────── Farmacovigilancia (8) ─────────
  mc('fv-01', 'farmacovigilancia', 1, 'Un evento adverso…', ['Implica siempre causalidad del fármaco', 'Es cualquier suceso desfavorable durante el tratamiento', 'Solo incluye reacciones alérgicas', 'Es un error de medicación'], 1, 'No implica causalidad.'),
  mc('fv-02', 'farmacovigilancia', 2, 'Puntuación de Naranjo de 6 corresponde a…', ['Dudosa', 'Posible', 'Probable', 'Definida'], 2, '5–8 = probable.'),
  mc('fv-03', 'farmacovigilancia', 2, 'En Naranjo, “¿existen causas alternativas?” respondido “no” suma…', ['+2', '+1', '0', '−1'], 0, 'Ausencia de causas alternativas: +2.'),
  tf('fv-04', 'farmacovigilancia', 1, 'La relación temporal entre un fármaco y un evento demuestra causalidad.', false, 'Es necesaria pero no suficiente.'),
  tf('fv-05', 'farmacovigilancia', 2, 'Una señal de seguridad es una posible nueva relación causal que requiere evaluación.', true, 'Definición de la OMS, en esencia.'),
  mc('fv-06', 'farmacovigilancia', 2, 'Un error de medicación se caracteriza por ser…', ['Inevitable', 'Prevenible', 'Siempre grave', 'Exclusivo del hospital'], 1, 'Es un fallo prevenible en el proceso de uso.'),
  mc('fv-07', 'farmacovigilancia', 1, 'Los formularios de notificación de PHARMAVERSE 3D…', ['Se envían a la autoridad sanitaria', 'Son educativos y se guardan solo en el navegador', 'Se publican en internet', 'Se envían por correo'], 1, 'Política de privacidad y seguridad de la aplicación.'),
  calc('fv-08', 'farmacovigilancia', 2, 'Respuestas Naranjo: P1 sí, P2 sí, P3 sí, P4 no se sabe, P5 no, P6 no se sabe, P7 no, P8 no, P9 no, P10 sí. Puntuación total?', 7, 'puntos', '1 + 2 + 1 + 0 + 2 + 0 + 0 + 0 + 0 + 1 = 7 (probable).', 0.001),

  // ───────── Toxicología (6) ─────────
  calc('tx-01', 'toxicologia', 1, 'ED50 = 10 mg/kg y TD50 = 200 mg/kg (compuesto ficticio). Índice terapéutico?', 20, '', 'TI = TD50/ED50 = 20.'),
  mc('tx-02', 'toxicologia', 2, 'Un fármaco de margen terapéutico estrecho…', ['No requiere vigilancia', 'Tiene poca separación entre dosis eficaz y tóxica', 'Siempre es inseguro', 'Tiene un TI muy alto'], 1, 'Ejemplos: warfarina, digoxina.'),
  mc('tx-03', 'toxicologia', 2, 'Cuando el metabolismo se satura (Michaelis–Menten)…', ['La semivida aparente aumenta con la concentración', 'La eliminación es más rápida', 'La AUC es proporcional a la dosis', 'No hay cambios'], 0, 'Cinética no lineal: la exposición crece más que proporcionalmente.'),
  match('tx-04', 'toxicologia', 2, 'Asocia el fármaco con su antídoto/antagonista conceptual.', [{ left: 'Opioides', right: 'Naloxona' }, { left: 'Benzodiacepinas', right: 'Flumazenilo' }, { left: 'Heparina', right: 'Protamina' }, { left: 'Warfarina', right: 'Vitamina K' }], 'Conceptos de antagonismo y reversión; el uso real se rige por protocolos clínicos.'),
  tf('tx-05', 'toxicologia', 1, 'NAPQI es un metabolito reactivo del paracetamol que se inactiva con glutatión.', true, 'Base conceptual de su hepatotoxicidad en sobredosis.'),
  mc('tx-06', 'toxicologia', 2, 'El hígado es órgano diana frecuente de toxicidad porque…', ['No recibe sangre', 'Concentra el metabolismo y recibe sangre portal', 'No tiene enzimas', 'Excreta todo por la orina'], 1, 'Formación de metabolitos reactivos y exposición de primer paso.'),

  // ───────── Farmacia clínica (6) ─────────
  mc('cl-01', 'farmacia-clinica', 2, 'La conciliación de la medicación consiste en…', ['Vender más medicamentos', 'Comparar listas de medicación en transiciones asistenciales', 'Calcular dosis', 'Elegir genéricos'], 1, 'Detecta omisiones, duplicidades y discrepancias.'),
  mc('cl-02', 'farmacia-clinica', 2, 'En un adulto mayor, el diazepam se considera potencialmente inapropiado principalmente por…', ['Bajo costo', 'Riesgo de caídas y deterioro cognitivo', 'Falta de eficacia', 'Interacción con alimentos'], 1, 'Criterios de Beers.'),
  mc('cl-03', 'farmacia-clinica', 3, 'La metformina se contraindica cuando la TFGe es menor de…', ['90', '60', '45', '30 mL/min/1,73 m²'], 3, 'Según fichas técnicas actuales.'),
  tf('cl-04', 'farmacia-clinica', 2, 'La enoxaparina se acumula en insuficiencia renal.', true, 'Eliminación renal.'),
  tf('cl-05', 'farmacia-clinica', 2, 'En farmacia clínica educativa se pueden dar recomendaciones personalizadas a pacientes reales desde la app.', false, 'La aplicación solo usa pacientes ficticios.'),
  mc('cl-06', 'farmacia-clinica', 2, 'Un INR elevado en paciente con warfarina tras iniciar ciprofloxacino sugiere…', ['Interacción', 'Mal uso del glucómetro', 'Error de laboratorio siempre', 'Efecto placebo'], 0, 'Interacción documentada (moderada).'),

  // ───────── Microbiología (4) ─────────
  mc('mb-01', 'microbiologia', 1, 'Los betalactámicos actúan sobre…', ['El ribosoma 50S', 'Las PBP de la pared celular', 'La ADN girasa', 'La membrana citoplasmática'], 1, 'Inhiben la síntesis del peptidoglicano.'),
  mc('mb-02', 'microbiologia', 2, 'Las betalactamasas…', ['Potencian la penicilina', 'Hidrolizan el anillo betalactámico', 'Son fármacos', 'Inhiben la girasa'], 1, 'Mecanismo de resistencia.'),
  mc('mb-03', 'microbiologia', 2, 'Las fluoroquinolonas inhiben…', ['La síntesis de pared', 'La ADN girasa y topoisomerasa IV', 'El ribosoma 30S', 'El ácido fólico'], 1, 'Bloquean la replicación del ADN.'),
  tf('mb-04', 'microbiologia', 1, 'Los antibióticos son útiles para tratar el resfriado común viral.', false, 'No actúan sobre virus; su uso innecesario favorece resistencias.'),

  // ───────── Farmacognosia y biotecnología (6) ─────────
  mc('fg2-01', 'farmacognosia', 1, 'La morfina es un…', ['Terpeno', 'Alcaloide', 'Flavonoide', 'Glucósido cardiotónico'], 1, 'Alcaloide del opio.'),
  mc('fg2-02', 'farmacognosia', 2, 'La digoxina es un…', ['Alcaloide', 'Glucósido cardiotónico', 'Terpeno', 'Péptido'], 1, 'Obtenida de Digitalis.'),
  mc('fg2-03', 'farmacognosia', 2, 'El sufijo “-mab” identifica…', ['Inhibidores de cinasas', 'Anticuerpos monoclonales', 'Antivirales', 'Estatinas'], 1, 'Nomenclatura DCI de anticuerpos monoclonales.'),
  tf('fg2-04', 'farmacognosia', 2, 'Un biosimilar es idéntico molecularmente a su producto de referencia.', false, 'Es altamente similar, sin diferencias clínicamente significativas.'),
  tf('fg2-05', 'farmacognosia', 1, 'El uso tradicional de una planta equivale a una indicación autorizada.', false, 'Son categorías distintas de evidencia.'),
  mc('fg2-06', 'farmacognosia', 2, 'La artemisinina es un…', ['Alcaloide', 'Sesquiterpeno lactónico', 'Flavonoide', 'Esteroide'], 1, 'Antimalárico derivado de Artemisia annua.'),

  // ───────── Industria y calidad (6) ─────────
  mc('id-01', 'industria', 1, '¿Qué fase de ensayos clínicos evalúa principalmente seguridad y farmacocinética en pocos participantes?', ['Fase I', 'Fase II', 'Fase III', 'Fase IV'], 0, 'Fase I.'),
  mc('id-02', 'industria', 2, 'Un resultado fuera de especificación (OOS) en un lote debe…', ['Ignorarse si los demás están bien', 'Investigarse antes de decidir sobre el lote', 'Repetirse hasta que salga bien', 'Corregirse en el registro'], 1, 'Requisito de BPM.'),
  mc('id-03', 'industria', 2, 'El criterio habitual de bioequivalencia para el IC 90 % de la razón de medias geométricas es…', ['70–130 %', '80,00–125,00 %', '90–110 %', '95–105 %'], 1, 'Criterio estándar para AUC y Cmax (con excepciones).'),
  tf('id-04', 'industria', 1, 'La trazabilidad permite localizar todas las unidades de un lote en caso de retirada.', true, 'Es su propósito.'),
  tf('id-05', 'industria', 2, 'El control de calidad y el aseguramiento de calidad son exactamente lo mismo.', false, 'QC analiza; QA garantiza el sistema.'),
  mc('id-06', 'industria', 2, 'La guía ICH Q1A(R2) trata sobre…', ['Buenas prácticas clínicas', 'Estudios de estabilidad', 'Validación analítica', 'Farmacovigilancia'], 1, 'Estabilidad de principios activos y productos.'),

  // ───────── Fisiología (6) ─────────
  mc('fs-01', 'fisiologia', 1, 'El receptor adrenérgico que predomina en el corazón es…', ['α1', 'β1', 'β2', 'M2'], 1, 'β1 aumenta frecuencia y contractilidad.'),
  mc('fs-02', 'fisiologia', 2, 'La aldosterona actúa principalmente en…', ['Túbulo proximal', 'Asa de Henle', 'Túbulo colector', 'Glomérulo'], 2, 'Reabsorbe Na⁺ y secreta K⁺.'),
  mc('fs-03', 'fisiologia', 1, 'El principal sitio de absorción oral de fármacos es…', ['Estómago', 'Intestino delgado', 'Colon', 'Esófago'], 1, 'Por su enorme superficie.'),
  tf('fs-04', 'fisiologia', 1, 'La glicoproteína P es un transportador de eflujo.', true, 'Expulsa sustratos fuera de la célula.'),
  tf('fs-05', 'fisiologia', 2, 'La angiotensina II es vasodilatadora.', false, 'Es vasoconstrictora.'),
  match('fs-06', 'fisiologia', 2, 'Asocia el segmento de la nefrona con el diurético que actúa allí.', [{ left: 'Asa de Henle', right: 'Furosemida' }, { left: 'Túbulo distal', right: 'Hidroclorotiazida' }, { left: 'Túbulo colector', right: 'Espironolactona' }], 'Farmacología renal.'),
];

export const QUESTION_MAP = new Map(QUESTIONS.map((q) => [q.id, q]));

export const MODULE_LABELS: Record<string, string> = {
  farmacocinetica: 'Farmacocinética',
  farmacodinamia: 'Farmacodinamia',
  'farmacologia-general': 'Farmacología general',
  'quimica-farmaceutica': 'Química farmacéutica',
  'fundamentos-quimica': 'Fundamentos de química',
  calculos: 'Cálculos farmacéuticos',
  farmacotecnia: 'Farmacotecnia',
  'farmacia-comunitaria': 'Farmacia comunitaria',
  interacciones: 'Interacciones',
  farmacovigilancia: 'Farmacovigilancia',
  toxicologia: 'Toxicología',
  'farmacia-clinica': 'Farmacia clínica',
  microbiologia: 'Microbiología',
  farmacognosia: 'Farmacognosia y biotecnología',
  industria: 'Industria y calidad',
  fisiologia: 'Fisiología',
};
