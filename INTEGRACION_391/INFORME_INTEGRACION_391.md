# Dieta Fácil Windows 3.9.1 — Integración para pruebas

Fecha: 17/12/2026. Candidata para compilar, no versión de producción.

## Origen y trazabilidad
Se ha utilizado el ZIP fuente 3.9.0 para compilar, cuyos 141 archivos coincidentes se han comparado byte a byte con los del ZIP compilado Windows 3.9.0: 141 idénticos. No se han modificado los ZIP originales.
Se ha integrado el motor del parche de medidas (incluye el de recetas), y el código de aplicación e index del parche PDF. La rama de suplementación anterior no estaba disponible como archivo; se ha reconstruido sobre esta base. No se han duplicado los cambios culinarios.
SQLite intacta: integrity_check = ok, foreign_key_check sin filas.

## Cambios
- Proteínas e hidratos: distribución independiente mediante productos.<clave>.modo (dentro/fuera), momento (desayuno/snack1/comida/snack2/cena) y cantidad (texto según etiqueta). Se agrupan únicamente cuando coinciden modo y momento. Una toma sustitutiva ocupa una de las solicitadas; una adicional incrementa el número de tomas. La opción general se conserva como valor por defecto.
- Creatina siempre independiente en extraSuplementos, sin consumir una toma. Se permiten valores nutricionales de productos comerciales; pura 0 kcal.
- Todas las kcal de los suplementos se descuentan del presupuesto alimentario en las nuevas dietas. Se comprueba margen diario ±5 %, también en Keto y alternativas. No se genera dieta incompatible. Conservación de la biblioteca histórica; la marca suplementacionVersion=391 distingue la semántica nueva. Los menús anteriores con suplementos se conservan; para cambiar sus platos con el nuevo motor se solicita regenerarlos.
- En ayuno se distribuyen horas orientativas en orden dentro de la ventana de alimentación; no son horarios exactos elegidos por el usuario. En Keto se conserva el límite operativo de 35 g de hidratos.
- Recetas: selección culinaria del parche anterior; medidas domésticas del parche anterior en todas las modalidades. No se altera el catálogo deportivo.
- PDF: diseño verde/dorado, nombre de colección, tomas identificadas, cantidades y macros, creatina aparte, totales diarios. Lista de compra incluye cantidades de suplementos por toma y días.
- Versiones de .NET y del instalador actualizadas a 3.9.1, sin cambiar AppId ni ubicación de datos. No se incluyen bin/obj, publicación o instalador antiguos.

## Pruebas realmente ejecutadas en esta integración
- PRUEBAS_INTEGRACION_391.js: 8/8 escenarios de generación de 5 días, con recuento, presupuesto calórico, macros, creatina, compra, firma y reimportación; además 3 comprobaciones (creatina comercial durante 7 días, bloqueo preventivo de una sola comida ordinaria, rechazo de hidratos incompatibles con Keto).
- PRUEBAS_CORRECCIONES.js: 20/20.
- PRUEBAS_FLUJO_APLICACION.js: 11/11; se han actualizado dos cadenas esperadas del título del objetivo para reflejar el nuevo PDF.
- pruebas/test_pdf.js: 5/5 escenarios de representación HTML; no ejecuta WebView2.
- Comprobación de sintaxis JavaScript de los archivos modificados y script embebido en configuración.
Los resultados de los tres parches se conservan como evidencia histórica, no se han vuelto a ejecutar sus matrices completas en esta integración. Las pruebas antiguas de suplementos 3.8.3 codifican expresamente la semántica anterior y no deben interpretarse como criterios de aceptación 3.9.1.

## Pendientes / límites
- Se mantiene provisionalmente el bloqueo cuando la configuración deja una sola comida ordinaria; no se ha validado una solución nutricionalmente suficiente para esa combinación. El requisito del usuario de 1 comida + 2 batidos no queda cerrado.
- Valores de suplementos por toma según etiqueta; si se dejan las cifras de ejemplo, no representan necesariamente el producto real. No se prescriben dosis; cantidades de texto, no conversiones automáticas de cacitos o gramos.
- No se ha repetido la matriz amplia de 1.200 a 3.000 kcal, todos los perfiles, 3/4/5 tomas, exclusiones y raciones. Persisten limitaciones del catálogo (incluida la dificultad conocida de 2.800 kcal en tres tomas económicas, no revalidada aquí). No hay validación clínica.
- No se ha compilado .NET ni Inno Setup ni abierto la interfaz WebView2 en Windows. Falta validar la apariencia de los controles, el PDF real y sus saltos de página. Para evitar fecha/URL automática, desactivar encabezados y pies en el diálogo de impresión.
- Los gramajes internos de los alimentos no se redondean adicionalmente; se conservan conversiones aproximadas. El parche culinario es una primera mejora, no la revisión completa de todos los menús.

## Cómo compilar y probar
1. Exportar una copia de la biblioteca desde 3.9.0 y cerrar la aplicación.
2. Extraer este ZIP en carpeta independiente. Ejecutar 01_CREAR_INSTALADOR_WINDOWS.cmd con .NET SDK 10 e Inno Setup instalados.
3. Abrir el nuevo instalador en INSTALADORES, verificar que indica 3.9.1. No utilizar el comando de solo instalador antes de compilar.
4. Seguir 02_LISTA_DE_PRUEBAS_WINDOWS.txt y enviar los PDF y cualquier incidencia.

Comandos de pruebas (desde DietaFacil.Windows/Content):
- node pruebas/PRUEBAS_INTEGRACION_391.js
- node pruebas/PRUEBAS_CORRECCIONES.js
- node pruebas/PRUEBAS_FLUJO_APLICACION.js
Desde raíz: node pruebas/test_pdf.js
