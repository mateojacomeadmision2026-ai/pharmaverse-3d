# PHARMAVERSE 3D

Plataforma educativa **gratuita, en español y sin registro** para aprender ciencias farmacéuticas con simuladores interactivos: farmacia virtual, laboratorios (farmacocinética, farmacodinamia, química, farmacotecnia), farmacia clínica y una universidad virtual en 4 niveles.

> ⚠️ **Simulador educativo.** No es un dispositivo médico ni sustituye a profesionales sanitarios. Todos los pacientes, recetas, precios y lotes son **ficticios**. El contenido farmacológico está marcado como *verificación pendiente* hasta su revisión editorial contra las fichas técnicas oficiales.

## Qué incluye

| Área | Funcionalidad |
|---|---|
| Farmacia virtual | Mapa de zonas, turnos con semilla (7 eventos: recetas, consultas, recepción, caducados, cadena de frío), revisión de recetas, dispensación por lote (FEFO), inventario con cuarentena y movimientos, caja/TPV con margen. |
| Atlas | 44 monografías con filtros, favoritos y comparador (hasta 3). |
| Laboratorio molecular 3D | 28 moléculas precalculadas (OpenChemLib, MMFF94s+): rotar, zoom, selección de átomos, 3 modos, grupos funcionales, comparación y ilustración conceptual de unión a receptor (*no es docking*). Respaldo 2D sin WebGL. |
| Farmacocinética | IV bolo, oral (Bateman), infusión, dosis múltiples, AUC analítico vs trapecios, escala log, CSV. |
| Farmacodinamia | Emax/Hill, antagonismo competitivo (Schild) y no competitivo, agonista parcial, ejercicios con semilla. |
| Farmacotecnia | Formulation Studio, Noyes–Whitney, Stokes, HLB, Arrhenius. |
| Química | Henderson–Hasselbalch, logD, cromatografía, calibración Beer–Lambert. |
| Cálculos | 13 calculadoras con fórmula, pasos, comprobación y validación dimensional. |
| Clínica | Conciliación, función renal (Cockcroft–Gault), hospital virtual, 12 casos clínicos, detective de interacciones (31 pares, 3 estados), farmacovigilancia (Naranjo; el formulario **nunca se transmite**), toxicología (sin dosis letales). |
| Especialización | Farmacognosia y biotecnología (simulador de extracción), industria (I+D, liberación de lotes, gráfico de control, retirada y trazabilidad). |
| Aprendizaje | 32 lecciones (4 niveles × 8), 138 preguntas, exámenes, repaso espaciado (SM-2), XP, logros, metas, glosario (51 términos), biblioteca de fuentes reales, tutor local por reglas (no es IA). |
| Datos | Progreso local (IndexedDB + localStorage), exportar/importar JSON validado con Zod, reinicios y borrado total. |

## Desarrollo

```bash
npm ci
npm run dev          # servidor de desarrollo
npm run typecheck    # TypeScript estricto
npm run lint         # ESLint
npm test             # Vitest (motores y datos)
npm run build        # compilación a dist/
npm run test:e2e     # Playwright (escritorio, iPhone, iPad) sobre la build
npm run molecules    # regenera las geometrías 3D (requiere openchemlib)
```

## Arquitectura

```
src/
  engines/     Motores científicos puros y deterministas (sin React)
  data/        Contenido: monografías, preguntas, casos, lecciones, referencias
  stores/      Estado persistente (zustand + IndexedDB/localStorage)
  lib/         Utilidades (RNG con semilla, formato, texto, persistencia/backup)
  components/  UI reutilizable, gráficos, visor molecular, layout
  pages/       Una página por sección (carga diferida)
```

Más detalle en [`docs/`](docs/): arquitectura, modelos científicos, fuentes y limitaciones. Estado de las tareas en [`TAREAS.md`](TAREAS.md).

## Despliegue

`.github/workflows/deploy.yml` ejecuta `npm ci`, typecheck, lint, pruebas, build y e2e; en `main` publica `dist/` en GitHub Pages (`base: /pharmaverse-3d/`, `HashRouter`). Requiere activar **Settings → Pages → Source: GitHub Actions** en el repositorio.

## Privacidad

Sin cuentas, sin analítica, sin cookies de seguimiento y sin llamadas a APIs externas. Los enlaces a DailyMed, PubChem, ARCSA, etc. solo se abren si el usuario los pulsa.

## Licencias de terceros

React, Vite, Tailwind CSS, three.js, React Three Fiber, drei, Recharts, Zustand, Zod, idb, lucide-react (MIT/ISC). OpenChemLib (BSD-3) se usa solo en tiempo de compilación para generar geometrías.
