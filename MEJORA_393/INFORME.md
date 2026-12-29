# Dieta Fácil 3.9.3 — mejora culinaria

Base: ZIP Windows 3.9.2, sin modificar el original. Alcance: selección del catálogo de recetas económicas y tradicionales, incluido ayuno por recetas. Se conservan el catálogo SQLite y su exportación JS, el diseño, la modalidad deportiva, Keto, suplementación, almacenamiento, AppId y origen local.

## Cambios
- Detectar coincidencias de proteínas y arroz/pasta por ingredientes de la receta, incluso en platos mixtos. Penalizaciones de selección, no prohibiciones absolutas.
- Priorizar meriendas sin elaboración, penalizar cenas de bocadillos y limitar repetición de preparaciones con pan. Preferir desayunos habituales.
- Mínimo de pan en bocadillos/sándwiches de 50 g y en molletes de 40 g, respetando los límites originales; no se alteran equivalencias ni macros de forma artificial.
- Evitar añadir pan como acompañamiento a platos que ya contienen arroz, pasta o patata según la clasificación del motor. Preferir complementos habituales.
- Búsqueda con pesos de calidad progresivos para intentar encontrar menús viables, conservando el margen energético diario de ±5 %. La búsqueda interna acepta hasta 4,98 % para dejar margen al redondeo.
- Unificar la versión de compilación a 3.9.3, incluido el script realmente invocado desde el CMD (antes identificaba 3.9.1). Eliminar binarios antiguos del paquete fuente. Regenerar manifiestos.

## Comparación reproducible
`node DietaFacil.Windows/Content/pruebas/PRUEBAS_CULINARIA_393.js RUTA_ABSOLUTA_AL_MOTOR_392` (omitir argumento para probar solo la nueva versión). Dos semillas fijas, dos colecciones, cuatro configuraciones, 7 días: 16 escenarios. 3.9.2: 12 generados; 3.9.3: 14 generados. En las 12 semanas comunes (84 días): repeticiones de grupo de proteína entre comida y cena 2→0, de arroz/pasta 9→0, meriendas que requieren elaboración según la clasificación de prueba 21→3, bocadillos/molletes con pan inferior al nuevo mínimo 8→0. No constituye una evaluación clínica ni una garantía para todas las semillas.

## Otras pruebas
Motor maestro 28/31 (tres escenarios de 2800 kcal bloqueados); integración de suplementos 8/8 y tres comprobaciones adicionales; controlador de suplementos 6/6; exclusiones 28 generados, 8 bloqueos, 0 fallos; cálculo energético 9/9; arranque 9/9; rendimiento 13/13; flujo 11/11; correcciones 20/20; PDF HTML 5/5. Los resultados completos están en esta carpeta. No se afirma que todas las pruebas históricas sean compatibles con la revisión culinaria.

## Pendientes
Dos escenarios económicos de 1500 kcal/5 tomas en la comparación siguen bloqueados. No se ha ampliado el catálogo de meriendas ni optimizado el aprovechamiento de sobras. Pueden seguir apareciendo combinaciones mejorables y repeticiones, particularmente con restricciones o suplementos. Se mantienen las limitaciones de datos nutricionales, fibra y alérgenos. No se ha compilado .NET ni Inno Setup ni ejecutado Windows/WebView2; validar en PC antes de considerar estable. No se incluye instalador compilado de 3.9.3.
