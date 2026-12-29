# Dieta Fácil Windows 3.9.9 — Revisión nutricional práctica

19/12/2026. Base: 3.9.8 PARA COMPILAR. Candidata fuente, no instalador ejecutado. Objetivo: alimentación cotidiana, no prescripción clínica. Mantener tolerancia ±5 %, raciones naturales y restricciones.

## Comprobaciones internas
- SQLite: integridad y relaciones correctas; 237 fichas, 236 con energía y macronutrientes, pan de masa madre inactivo. 106 con fibra y 43 con HC disponibles documentados; cero aprobaciones de producción en tabla original. No se altera esa clasificación.
- Catálogos en ejecución: 335 referencias (201 históricas, 134 maestras), 317 con energía/macros; 18 sin macro en catálogo histórico y no habilitadas allí. No se confunde ese dato con las 237 fichas SQLite.
- No se detectaron valores negativos, energía superior a 900 kcal/100 g o ml, ni macros cuya suma exceda 100,01 g en referencias numéricas. 183 referencias históricas concuerdan con SQLite dentro de 0,1. 978/978 cálculos de ingredientes de 207 recetas exportadas concuerdan dentro de 0,01; 207/207 sumas de receta dentro de 0,1.
- Keto: 80/80 perfiles de energía, proteína e hidratos disponibles exactos en su matriz y coherentes con las sumas por ingrediente dentro de 0,01. Hay 14 perfiles de grasa por intervalo y 8 de fibra ausente; no se convierten en ceros ni en estimaciones inventadas. La matriz dedicada se conserva.
- Cribado orientativo 4-4-9: tres discrepancias grandes en términos absolutos y relativos (vino blanco, canela, pimentón). El cálculo simple no contempla alcohol, fibra ni distintos factores de energía; no se modifica ninguna ficha sin evidencia suficiente. Vino no habilitado en catálogo histórico; especias en pequeñas cantidades. Hidratos en catálogos generales no totalmente armonizados. Las referencias de copos de maíz no certifican ausencia de azúcar añadido: comprobar etiqueta concreta si se requiere.
- No se han cotejado las 237 fichas con fuentes externas actuales ni realizado validación clínica. Se mantienen los valores y trazabilidad originales. No se declara aprobación nutricional profesional ni seguridad frente a trazas.

## Correcciones de uso cotidiano
- Los nuevos menús de recetas propagan el estado de peso explícito (seco, crudo, cocido, escurrido, desalado) a la lista de compra.
- En las recetas que ya usan una equivalencia 1:1 de volumen en el catálogo, se muestran ml en compra y se avisa de que la equivalencia es aproximada (11 registros). No se convierte indiscriminadamente una masa a volumen ni se cambian cantidades numéricas.
- Se preservan IDs, gramajes de cálculo, macros, recetas, selección del motor, diseño y menús guardados. Las listas de menús antiguos se mantienen según la información que ya guardaron.
- Se actualizan las referencias activas del instalador, scripts y versión nativa; se regeneran manifiestos.

## Pruebas de esta entrega
Auditoría Python de solo lectura: Herramientas/Auditar-Nutricion-399.py. Comparación de salida de 218 recetas (207 + 11 variantes), 118 estados explícitos, 11 volúmenes aproximados; macros y cantidades idénticos a 3.9.8. Prueba Node reproducible PRUEBAS_NUTRICION_399.js (argumento opcional: ruta absoluta a motor_29.js de 3.9.8). Consulta los TXT y archivos .exit de esta carpeta para los resultados efectivos. No se repite matriz 144 ni certificación de alérgenos. Los resultados MEJORA_398 son históricos y no se atribuyen a una nueva ejecución.

## Siguiente fase: 4.0 candidata de estabilidad y experiencia
Congelar nuevas funcionalidades y datos; probar Windows real: instalación y actualización conservando biblioteca; arranque y navegación; generación y cambios de objetivos; suplementos y restricciones; mensajes útiles ante bloqueo (proponer 4 o 5 tomas sin cambiarlas automáticamente); lista de compra y marcas; PDF e impresión; exportación/importación; cierre y reapertura sin pérdida. Medir tiempos de generación (normal y búsqueda de reserva) y corregir fallos reproducibles. Verificar advertencia WindowsBase/WebView2 antes de distribución. Probar distintas resoluciones. Solo después de validar Windows portar a Android. No publicar como programa clínico.
