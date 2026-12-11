# Arquitectura

- **Vite + React 19 + TypeScript estricto** (`noUncheckedIndexedAccess`). Rutas con `HashRouter` para que GitHub Pages sirva cualquier ruta sin configuración de servidor; `base: '/pharmaverse-3d/'`.
- **Motores (`src/engines`)**: funciones puras, sin acceso al DOM ni a React. Toda aleatoriedad usa `createRng(seed)` (mulberry32), por lo que turnos, exámenes y ejercicios son reproducibles. Cada motor tiene pruebas en Vitest.
- **Datos (`src/data`)**: contenido tipado (`src/types`), separado de los componentes. Cada ítem lleva `verification` (`verificado | pendiente | calculado | ficticio`).
- **Estado (`src/stores`)**: zustand con `persist`. Preferencias en localStorage (lectura síncrona para evitar parpadeo de tema); progreso, farmacia y laboratorio en IndexedDB (`idb`).
- **Respaldo (`src/lib/persistence/backup.ts`)**: esquema Zod versionado; la importación valida todo antes de aplicar nada.
- **Carga diferida**: cada página es un chunk; three.js, recharts, el índice de búsqueda y el tutor se cargan solo cuando se usan.
- **3D**: geometrías precalculadas en build (`scripts/build-molecules.mjs`), por lo que el navegador no ejecuta química computacional. Sin WebGL se usa una proyección SVG.
- **Accesibilidad**: enlace "saltar al contenido", navegación por teclado (pestañas con flechas, modales con trampa de foco y Esc), etiquetas ARIA en gráficos, `prefers-reduced-motion` y opción manual de reducir movimiento.
