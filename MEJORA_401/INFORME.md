# Dieta Fácil 4.0.1 — primera revisión tras validación real de 4.0.0

Base: ZIP fuente 4.0.0 candidata. El usuario confirmó en Windows arranque, almacenamiento, recuperación, exportación y compatibilidad con menús antiguos. Indicó pantalla en blanco de aproximadamente dos segundos durante cálculo/transición. PDF Keto antiguo: martes desayuno 96 g y viernes cena 162 g de sardinas figuraban como cucharadas de aceite. La conservación de cadenas antiguas en el menú guardado exige reconstruir su presentación, no solo corregir el generador actual.

## Cambios
- `motor_29.js`: etiquetas Keto por ID exacto, 54 ingredientes. Sardina y atún conservan peso escurrido; solo el ID `oil` se expresa como cucharaditas de aceite. Huevos enteros aproximados si su diferencia con el peso de referencia no excede el 10%; en otro caso gramos. Se mantiene el peso exacto mostrado. Nombres de consumo más sencillos, con estado crudo/cocido/escurrido relevante. Los datos fuente y macros permanecen inalterados. `displayPlan` retorna una proyección sin mutar el menú de origen, usada en el visor y PDF; no cambia el original de la biblioteca. Las etiquetas nuevas también se generan así. No es posible certificar una corrección de un menú cuyo ingrediente estructurado ya sea erróneo; se presupone que conserva el ID y gramos correctos. No se dispone del JSON original del PDF aportado, solo del PDF y de la reconstrucción de su caso de fallo.
- `aplicacion.js` + `index.html`: capa de espera accesible, dos ciclos de animación antes de cálculo síncrono, bloquea solicitudes repetidas, retira capa en éxito y error; elimina el fundido que ocultaba el panel. No es procesamiento en segundo plano, no garantiza acelerar el cálculo. La pantalla precedente se mantiene hasta cargar el siguiente panel según lógica previa.
- `fase3_vistas.js`: sardinas/atún/caballa/anchoa clasificados como pescado en lista de compra antes de comprobar aceite.
- `pruebas/test_pdf.js`: entorno simulado actualizado. Prueba histórica Windows 3.3: se carga el catálogo maestro que faltaba. Versiones del EXE, manifiesto, instalador y guardas PowerShell a 4.0.1. No cambia AppId ni almacenamiento. No se modifica la base nutricional ni se amplía el motor. Se conserva la incidencia Keto con suplemento dentro aplazada.

## Validación
Ejecutadas 13 baterías históricas (véanse `.exit` y `.txt`), cinco escenarios HTML PDF, 162 etiquetas de los 54 IDs Keto, reconstrucción simulada del ejemplo antiguo, comparación de cuatro planes con 4.0.0 y dos escenarios de espera (éxito, doble solicitud, error y conservación). Matriz focal Keto de tres tomas en `KETO_3_TOMAS.txt`. La comparación requiere pasar el motor original como argumento a `PRUEBAS_PRESENTACION_401.js`.

## Pendiente en Windows
1. Abrir la dieta antigua de 1650 kcal y exportarla: sardinas martes desayuno y viernes cena, pesos correctos. Verificar lista de compra. No consumir según las indicaciones erróneas del PDF anterior.
2. Generar plan y observar aviso «Generando dieta…», ausencia de pantalla en blanco y errores controlados. El motor es síncrono, la animación puede detenerse durante el cálculo. No se ha ejecutado WebView2 real.
3. Comprobar compilación e instalación, conservación de biblioteca. Rediseño global y actualización de logo visual se dejan para 4.0.2. No se fuerza la eliminación de cabeceras/pies del diálogo de impresión.
