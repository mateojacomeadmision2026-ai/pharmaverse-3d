import {
  Home, GraduationCap, Store, BookOpenText, Atom, LineChart, Activity, FlaskConical, TestTubes, Stethoscope,
  GitCompareArrows, ShieldAlert, Skull, Leaf, Factory, Calculator, Hospital, ClipboardList, Library, FileCheck2,
  UserRound, Settings, type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  path: string;
  label: string;
  description: string;
  icon: LucideIcon;
  group: 'Principal' | 'Laboratorios' | 'Clínica' | 'Especialización' | 'Aprendizaje';
  accent: 'brand' | 'pharma' | 'sim' | 'emerald' | 'amber' | 'rose' | 'slate';
  keywords?: string[];
}

export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Inicio', description: 'Panel principal y progreso', icon: Home, group: 'Principal', accent: 'brand' },
  { path: '/universidad', label: 'Mi universidad farmacéutica', description: 'Ruta de aprendizaje en 4 niveles', icon: GraduationCap, group: 'Principal', accent: 'brand', keywords: ['academia', 'lecciones', 'cursos'] },
  { path: '/farmacia', label: 'Farmacia virtual', description: 'Turnos, recetas, inventario y caja', icon: Store, group: 'Principal', accent: 'emerald', keywords: ['dispensación', 'inventario', 'fefo', 'turno', 'receta'] },
  { path: '/atlas', label: 'Atlas de medicamentos', description: 'Monografías, filtros y comparador', icon: BookOpenText, group: 'Principal', accent: 'pharma', keywords: ['monografía', 'medicamento', 'principio activo'] },
  { path: '/laboratorio-molecular', label: 'Laboratorio molecular 3D', description: 'Moléculas, átomos y grupos funcionales', icon: Atom, group: 'Laboratorios', accent: 'sim', keywords: ['3d', 'molécula', 'estructura'] },
  { path: '/farmacocinetica', label: 'Farmacocinética', description: 'Motor PK: IV, oral y dosis múltiples', icon: LineChart, group: 'Laboratorios', accent: 'sim', keywords: ['pk', 'auc', 'semivida', 'cmax'] },
  { path: '/farmacodinamia', label: 'Farmacodinamia', description: 'Curvas Emax, agonismo y antagonismo', icon: Activity, group: 'Laboratorios', accent: 'pharma', keywords: ['pd', 'ec50', 'emax', 'hill'] },
  { path: '/farmacotecnia', label: 'Farmacotecnia', description: 'Formulation Studio y farmacia física', icon: FlaskConical, group: 'Laboratorios', accent: 'sim', keywords: ['formulación', 'excipientes', 'stokes', 'hlb'] },
  { path: '/quimica', label: 'Química farmacéutica', description: 'Ionización, logD, cromatografía', icon: TestTubes, group: 'Laboratorios', accent: 'sim', keywords: ['pka', 'logp', 'cromatografía', 'beer'] },
  { path: '/calculos', label: 'Cálculos farmacéuticos', description: 'Calculadoras con pasos y unidades', icon: Calculator, group: 'Laboratorios', accent: 'brand', keywords: ['dilución', 'molaridad', 'bioequivalencia'] },
  { path: '/farmacia-clinica', label: 'Farmacia clínica', description: 'Conciliación y seguimiento', icon: Stethoscope, group: 'Clínica', accent: 'emerald' },
  { path: '/hospital', label: 'Hospital virtual', description: 'Planta con pacientes ficticios', icon: Hospital, group: 'Clínica', accent: 'emerald' },
  { path: '/casos', label: 'Casos clínicos', description: '12 casos ficticios con retroalimentación', icon: ClipboardList, group: 'Clínica', accent: 'emerald' },
  { path: '/interacciones', label: 'Interacciones', description: 'Detective de interacciones', icon: GitCompareArrows, group: 'Clínica', accent: 'amber' },
  { path: '/farmacovigilancia', label: 'Farmacovigilancia', description: 'Naranjo y notificación educativa', icon: ShieldAlert, group: 'Clínica', accent: 'amber' },
  { path: '/toxicologia', label: 'Toxicología', description: 'Dosis-respuesta y seguridad', icon: Skull, group: 'Clínica', accent: 'rose' },
  { path: '/farmacognosia', label: 'Farmacognosia y biotecnología', description: 'Productos naturales y biológicos', icon: Leaf, group: 'Especialización', accent: 'emerald' },
  { path: '/industria', label: 'Industria farmacéutica', description: 'I+D, lotes, calidad y retiradas', icon: Factory, group: 'Especialización', accent: 'slate' },
  { path: '/biblioteca', label: 'Biblioteca', description: 'Fuentes, glosario y política editorial', icon: Library, group: 'Aprendizaje', accent: 'slate', keywords: ['referencias', 'glosario', 'fuentes'] },
  { path: '/examenes', label: 'Exámenes', description: 'Banco de preguntas y repaso espaciado', icon: FileCheck2, group: 'Aprendizaje', accent: 'brand', keywords: ['quiz', 'preguntas', 'evaluación'] },
  { path: '/perfil', label: 'Perfil y progreso', description: 'XP, logros y estadísticas', icon: UserRound, group: 'Aprendizaje', accent: 'brand' },
  { path: '/configuracion', label: 'Configuración', description: 'Tema, datos y privacidad', icon: Settings, group: 'Aprendizaje', accent: 'slate', keywords: ['exportar', 'importar', 'borrar', 'tema'] },
];

export const NAV_GROUPS: NavItem['group'][] = ['Principal', 'Laboratorios', 'Clínica', 'Especialización', 'Aprendizaje'];

export const MOBILE_PRIMARY = ['/', '/farmacia', '/atlas', '/universidad'];
