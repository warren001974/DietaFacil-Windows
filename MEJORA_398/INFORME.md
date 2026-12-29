# Dieta Fácil Windows 3.9.8 — Fiabilidad del motor (19/12/2026)

Base: proyecto fuente 3.9.7, comparado con ZIP compilado 3.9.7 (292/292 archivos fuente idénticos). No se modifican los originales. Candidata para compilar.

## Cambios
- El método normal de recetas se conserva. Si no encuentra una semana, ejecuta una búsqueda de reserva acotada con siete objetivos por plato (0,45 a 1,7 del reparto nominal), repartiendo el presupuesto pendiente entre las tomas restantes, sin alterar los límites de ingredientes, volumen, familia, suplementos ni exclusiones. Se añaden cuatro tentempiés de una pieza de fruta o un yogur por colección, solo elegibles en reserva. No son registros nuevos en SQLite: reutilizan ingredientes y valores existentes. Se conservan las preferencias culinarias y semanales.
- Por alimentos: se reutilizan cálculos de ajuste por categoría y objetivo (caché local a una generación); la reserva redistribuye la energía restante y, si el presupuesto de alimentos es al menos 2400 kcal, permite un complemento habitual de los alimentos existentes por plantilla, respetando exclusiones, los límites por alimento y 850 g por toma. No duplica ingredientes ni añade pan a un plato que ya contiene arroz, pasta, patata o pan. No se fuerza un número distinto de tomas. Keto y reglas de suplementos no se modifican. Se conserva el ajuste doméstico 3.9.7.
- La reserva es limitada, no una prueba matemática de imposibilidad. Puede tardar más que la ruta normal. No se debe generar un menú por debajo o por encima del ±5 %. Los formatos de compra continúan siendo orientativos.

## Comparación reproducible
Dos semillas LCG (17 y 93), 8 objetivos (1200, 1500, 1800, 2000, 2225, 2500, 2800 y 3000 kcal), 3 modalidades (económica, tradicional, deportiva), 3/4/5 tomas, 7 días; perfil adulto de prueba, sin suplementos ni restricciones. Son escenarios técnicos, no prescripciones nutricionales.

| Semilla | 3.9.7 | 3.9.8 | Recuperados | Regresiones |
|---|---:|---:|---:|---:|
|17|64/72|69/72|5|0|
|93|65/72|70/72|5|0|
|Total|129/144|139/144|10|0|

Bloqueados: 2800/3 económica semilla 17 (funciona con 93); 3000/3 económica y tradicional con ambas semillas. No se afirma que sean imposibles. No se amplían los límites para superarlos. Desviación máxima 4,9233 % en 139 semanas aceptadas. El escenario deportivo 3000/4 ya funcionaba con semilla 93 en 3.9.7; por eso se cuentan diez recuperaciones, no once. Los 16 casos específicos de los ocho escenarios problemáticos se comprobaron adicionalmente con PRUEBAS_FIABILIDAD_398: 11 generaciones y 5 bloqueos; cero errores de aserción. En las generaciones se verificaron cantidades/límites, macros por ingrediente y día, número de tomas, compra sin mutación, exclusiones y validación de importación.

## Pruebas de no regresión
Motor maestro 31/31; cálculo energético 9/9; arranque 9/9; navegación 13/13; flujo/persistencia 11/11; correcciones/importación 20/20; suplementos 17/17; compra 19/19 y vista 5/5. Exclusiones: 28 válidos, 8 bloqueos, 0 fallos, 2138 comprobaciones. Raciones 3.9.7: 20/20 utilizando como referencia el motor 3.9.6, resultados idénticos a la mejora 3.9.7 (269/276, 75/76 huevos). En una ejecución inicial se pasó por error el motor 3.9.7 a esa prueba histórica, que calcula el delta Keto respecto a 3.9.6; esa ejecución falló, se corrigió el argumento y se repitió correctamente. No se atribuye ese fallo al producto.

## Cómo reproducir
Desde DietaFacil.Windows/Content: `node pruebas/PRUEBAS_MATRIZ_398.js 17 all` y `node pruebas/PRUEBAS_MATRIZ_398.js 93 all`. Para la referencia, añadir como cuarto argumento la ruta absoluta al motor_29.js extraído de 3.9.7 (tercer argumento del script tras node y nombre de archivo: ruta después de `17 all`). `node pruebas/PRUEBAS_FIABILIDAD_398.js 17 ext` y `node pruebas/PRUEBAS_FIABILIDAD_398.js 93 ext` comprueban los casos específicos y salen con error si falla una aserción. Los bloqueos de generación se registran por separado. Los tiempos dependen del equipo. Las pruebas de comparación de raciones requieren el archivo de la 3.9.6, no la 3.9.7.

## Límites
Base SQLite, catálogos, interfaz, diseño, compra y persistencia sin cambios. No se recalculan dietas guardadas. Se actualizan ambas copias del script PowerShell, manifiesto nativo, proyecto .NET y nombre del instalador. No se ha compilado ni ejecutado en Windows/WebView2 ni verificado impresión real o realizado validación clínica. Tampoco se ha probado exhaustivamente cada combinación de suplementos y exclusiones con los objetivos extremos. Mantener el ZIP compilado 3.9.7 y copia de biblioteca antes de instalar.
