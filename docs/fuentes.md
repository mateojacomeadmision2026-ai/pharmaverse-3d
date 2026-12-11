# Fuentes y política editorial

- Solo se citan fuentes públicas e identificables: agencias (FDA/DailyMed, EMA, ARCSA), bases de datos (PubChem, ATC/DDD de la OMS), guías (ICH, OMS), artículos con identificador (Naranjo 1981, Cockcroft–Gault 1976) y libros de texto como obras de consulta general (sin reproducir su contenido).
- La lista completa está en `src/data/references/references.ts` y se ve en la app en **Biblioteca → Fuentes**.
- **Todo el contenido farmacológico está marcado como `pendiente`**: es un resumen educativo que aún no ha pasado revisión editorial contra la ficha técnica oficial. Ningún ítem se marca como `verificado` sin esa revisión.
- EE. UU. (FDA) y Ecuador (ARCSA) se distinguen explícitamente: la plataforma no afirma el estado de registro de ningún medicamento.
- Durante el desarrollo no hubo acceso a PubChem ni DailyMed desde el entorno de compilación; por eso las geometrías se calcularon localmente con OpenChemLib a partir de SMILES y los enlaces a esas bases se generan como búsquedas que abre el usuario.
