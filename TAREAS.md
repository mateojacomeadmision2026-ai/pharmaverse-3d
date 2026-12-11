# Lista de tareas — PHARMAVERSE 3D

Leyenda: ✅ hecho y probado · 🟡 hecho con alcance reducido (ver nota) · ⬜ pendiente

## Fase I — Base técnica
- ✅ Vite + React 19 + TypeScript estricto, Tailwind 4, HashRouter, `base: /pharmaverse-3d/`
- ✅ Diseño claro/oscuro, navegación lateral (escritorio) e inferior (móvil), búsqueda global (Ctrl/⌘+K, /)
- ✅ Persistencia local (IndexedDB + localStorage), respaldo JSON con Zod, borrado total
- ✅ Aviso legal inicial, accesibilidad básica (teclado, foco, ARIA, reducir movimiento)
- ✅ Workflow `.github/workflows/deploy.yml` (typecheck, lint, test, build, e2e, Pages)

## Fase II — Farmacia virtual (primera entrega)
- ✅ Mapa de zonas, turnos con semilla (7 eventos), revisión de recetas con calificación
- ✅ Dispensación por lote con FEFO, inventario (recepción, cuarentena, traslado, ajuste, historial)
- ✅ Caja/TPV con margen; precios marcados como ficticios

## Fase III — Atlas y laboratorio molecular
- ✅ 44 monografías, filtros, favoritos, comparador (hasta 3)
- ✅ 28 moléculas 3D (modos, selección de átomos, grupos funcionales, comparación, respaldo 2D)
- ✅ Ilustración conceptual de unión a receptor con aviso "no es docking"

## Fase IV — Laboratorios
- ✅ Farmacocinética (IV, oral, infusión, dosis múltiples, CSV)
- ✅ Farmacodinamia (Emax/Hill, antagonismos, Schild, agonista parcial, ejercicios)
- ✅ Farmacotecnia (Formulation Studio, Noyes–Whitney, Stokes, HLB, Arrhenius)
- ✅ Química (ionización, logD, cromatografía, Beer–Lambert)
- ✅ 13 calculadoras con pasos y validación dimensional

## Fase V — Clínica
- ✅ Farmacia clínica (conciliación, Cockcroft–Gault, seguimiento)
- ✅ Hospital virtual (4 salas con alertas)
- ✅ 12 casos clínicos con retroalimentación
- ✅ Interacciones (31 pares, 3 estados, sustancias personalizadas, quiz)
- ✅ Farmacovigilancia (Naranjo, formulario educativo que nunca se transmite, registro local)
- ✅ Toxicología (curvas cuantales, Michaelis–Menten, antídotos sin dosis)

## Fase VI — Especialización
- ✅ Farmacognosia y biotecnología (productos naturales, simulador de extracción, biotecnología)
- ✅ Industria (I+D, liberación de 6 lotes, gráfico de control, retirada y trazabilidad)

## Fase VII — Aprendizaje
- 🟡 Universidad: 32 lecciones (4 niveles × 8). **16 completas, 16 "en desarrollo"** (objetivos, conceptos, simulación y autoevaluación, con texto explicativo más breve; marcado en la app)
- ✅ 138 preguntas (4 tipos), exámenes por módulo y acumulativos, repaso espaciado SM-2
- ✅ XP, niveles, 8 logros, metas, perfil
- ✅ Biblioteca (28 fuentes reales, glosario de 51 términos, política editorial, limitaciones, EE. UU./Ecuador)
- ✅ Tutor local por reglas (se identifica como no-IA, sin consejos clínicos)

## Fase VIII — Calidad y publicación
- ✅ 102 pruebas Vitest/RTL (motores, datos, respaldo, componentes)
- ✅ 105 pruebas Playwright en escritorio, iPhone 14 e iPad (103 superadas, 2 omitidas por diseño: atajo de teclado en táctil)
- ⬜ Activar GitHub Pages (Settings → Pages → Source: GitHub Actions) y fusionar en `main` para desplegar
- ⬜ Revisión editorial de monografías contra fichas técnicas oficiales (todo el contenido está en estado `pendiente`)
- ⬜ Completar el texto de las 16 lecciones "en desarrollo"
- ⬜ Pruebas manuales en Safari/WebKit y Firefox reales (las e2e usan Chromium con emulación de dispositivos)
- ⬜ Auditoría de accesibilidad con lector de pantalla
- ⬜ Ampliar catálogo de interacciones y moléculas 3D
