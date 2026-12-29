# Dieta Fácil Windows 3.9.4 — 19/12/2026

Candidata fuente para compilar. Base: DIETA_FACIL_WINDOWS_3_9_3_PARA_COMPILAR.zip. No ejecutada ni compilada en Windows. Conservar diseño, datos y AppId. No modificar las dietas guardadas.

## Cambios
- 11 combinaciones cotidianas por colección (3 desayunos, 8 medias mañanas/meriendas), derivadas en tiempo de ejecución de ingredientes del catálogo maestro con sus IDs, etiquetas y valores existentes. No son 22 fichas nuevas de SQLite ni validación nutricional. No ampliar la base sin sincronizar la exportación JS.
- Preferencias para snacks que no requieren cocinar, evitar dos snacks del mismo grupo o repetir fruta en ellos; preferencias no prohibiciones. Corregido filtro plural de tortillas de trigo.
- En recetas, equivalencias enteras para filetes, yogures, latas, tarrinas y porciones: si no son razonables, mostrar gramos. No se redondean gramajes internos para esta presentación. No se cambia modalidad deportiva ni Keto.
- Actualizadas versiones nativas y manifiestos. Prueba maestra adaptada a combinaciones derivadas y tolerancia diaria del 5 %.

## Pruebas ejecutadas
- Comparación reproducible (semillas 17 y 93, siete días, 16 escenarios por versión): 3.9.3 14/16; 3.9.4 16/16. En 14 semanas comunes (98 días): meriendas que requieren cocinar según el detector 11 → 1; repeticiones proteína/arroz/pasta y bocadillos pequeños 0 → 0. Desviación diaria máxima nueva 4,754 %.
- Prueba maestra: 31/31, en una ejecución (semilla no fijada). No garantiza otras semillas ni la matriz completa de 72 configuraciones.
- Exclusiones: 28 generados, 8 bloqueos, 0 fallos; 2.106 comprobaciones y 7 alternativas.
- Calorías 9/9; arranque 9/9; navegación optimizada 13/13; flujo y persistencia 11/11; correcciones/importación 20/20; suplementos integración 8/8 + 3 adicionales; controlador suplementos 6/6; HTML PDF 5/5.
- Comparación con semilla fija: alimentos, ayuno por alimentos y Keto idénticos en un escenario por modo. Combinaciones cotidianas: 11 por colección, ingredientes/flags existentes. Medidas domésticas: ejemplos de filete y yogur.
- Verificación SQLite y hash de base: idéntica a 3.9.3; integridad OK, sin claves foráneas rotas.

Reproducción desde Content: `node pruebas/PRUEBAS_CULINARIA_393.js RUTA_AL_MOTOR_393.js` y `node pruebas/PRUEBAS_COTIDIANAS_394.js RUTA_AL_MOTOR_393.js`. La ruta anterior debe apuntar al motor original extraído del ZIP 3.9.3. Sin argumento se ejecutan solo las pruebas de la versión actual. Logs en esta carpeta. No se han vuelto a ejecutar todas las pruebas históricas.

## Pendiente
Probar instalación, WebView2, PDF real, biblioteca y suplementos en Windows. Completar matriz 72 con varias semillas, más restricciones, variedad semanal, aprovechamiento de sobras y validación de datos nutricionales (fibra, hidratos disponibles, macros y alérgenos). No modificar tolerancia para forzar resultados. Conservar ayuno, Keto, modalidad deportiva y suplementos. Android solo tras aprobar Windows. No es una validación clínica.
