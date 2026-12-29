# DIETA FÁCIL 3.0 — FASE 3.1: CORRECCIONES DE LA AUDITORÍA

**Fecha:** 26 de noviembre de 2026  
**Base:** `DIETA_FACIL_3_0_FASE_3_MOTOR_2_9_REVISADO_PARA_PROBAR.zip`  
**Respaldo original conservado:** `DIETA_FACIL_WINDOWS_2_9_MARMOL_ELEGANCE_CORREGIDA_PARA_COMPILAR(1).zip`  
**Entrega:** `DIETA_FACIL_3_0_FASE_3_1_CORREGIDA_PARA_PROBAR.zip`

## 1. Objetivo de esta fase

Corregir los cuatro hallazgos de la auditoría independiente sin modificar los 20 HTML de pantallas y ventanas aprobados ni alterar catálogos, fórmulas o recetas del motor 2.9.

## 2. Correcciones aplicadas

### H1 — Coherencia entre menú y parámetros del cálculo

- Cada plan recién generado incorpora `calculoFirma`, una **huella de consistencia no criptográfica** de las entradas empleadas: perfil, objetivo, alimentación, restricciones, suplementos, modalidad, estilo de recetas y configuración de ayuno cuando corresponda.
- Si los datos cambian, el menú anterior se marca como pendiente de regeneración. Se impiden su guardado, impresión, exportación de PDF y lista de la compra hasta recalcularlo o reabrir una copia coherente.
- La exportación del menú toma el **objetivo del plan calculado**, no el valor actual del formulario, y el horario de ayuno del plan.
- Antes de desechar una dieta con modificaciones sin guardar para iniciar otra desde configuración, se pide confirmación.
- Los planes 2.9 existentes sin huella se migran únicamente cuando su objetivo, modalidad, días y tomas coinciden con la configuración activa; las copias importadas se someten a validación estructural adicional.

### H2 — Recuperación íntegra del modo de ayuno y estilo

- Se guarda y recupera `fastMode` (`recetas`/`alimentos`) junto a `fastTime`.
- Se conserva el estilo de recetas utilizado al calcular el menú.
- Las copias anteriores sin `fastMode` usan la pantalla semanal de origen para recuperar el submodo.

### H3 — Lista de compra con suplementos separados

- Los **alimentos** conservan su agregación en gramos, a partir de los ingredientes del plan.
- Los **suplementos** seleccionados aparecen en un bloque separado, sin alterar los cuatro grupos alimentarios aprobados.
- Se indica el número de días de consumo detectados y «según etiqueta»; **no se inventan gramos, dosis ni envases** a partir de kcal o macronutrientes.
- Las casillas de selección y la impresión de la compra contemplan también los suplementos.

### H4 — Validación más estricta de copias JSON

- Admite copias JSON **versión 1** con menús genuinos del motor 2.9; rechaza versiones incompatibles y planes de demostración.
- Verifica modalidad, procedencia declarada, perfil, objetivo, días, tomas, horario y submodo de ayuno, forma de las comidas, IDs de ingredientes y pesos positivos.
- Compara macronutrientes de cada día con sus tomas y, para el catálogo normal, comprueba calorías calculadas con los gramajes y fichas de alimentos.
- Impone límite de 15 MB por archivo y 200 menús por lote; valida **todos** antes de agregar cualquiera y evita nombres repetidos al importar.
- **La huella y la validación son controles de coherencia, no firmas digitales ni garantía de autenticidad clínica o criptográfica**. La matriz Keto sigue siendo experimental.

## 3. Archivos modificados y conservados

**Modificados:** `aplicacion.js` (gestión de estado y biblioteca), `fase3_vistas.js` (vista de compra), `index.html` (carga del nuevo módulo de integridad), `00_LEEME_PRIMERO_FASE_3.txt` (instrucciones actualizadas), `MANIFEST_SHA256.txt` (regenerado).

**Añadidos:** `integridad.js`, `pruebas/PRUEBAS_CORRECCIONES.js`, `pruebas/PRUEBAS_FLUJO_APLICACION.js` y este informe.

**Sin cambios:** los 10 archivos de `pantallas/`, los 10 de `ventanas/`, `motor_29.js`, `motor_29_catalogos.js`, `datos_fase2.js`, `fase2_semana.js` y `puente.js`. La versión Windows 2.9 original no se modificó ni se reempaquetó.

## 4. Pruebas ejecutadas

| Batería | Resultado |
|---|---:|
| `node pruebas/PRUEBAS_MOTOR_29.js` | 25/25 |
| `node pruebas/PRUEBAS_CORRECCIONES.js` | 20/20 |
| `node pruebas/PRUEBAS_FLUJO_APLICACION.js` | 11/11 |
| **Total** | **56/56** |

Se comprobó además la sintaxis de todos los archivos JavaScript independientes modificados y el manifiesto SHA-256 del ZIP generado. Las pruebas del flujo de aplicación utilizan un DOM simulado y verifican efectivamente las rutas que invalidan, bloquean y regeneran el menú, además de la apertura del menú de ayuno.

## 5. Limitaciones y pruebas pendientes

- Las pruebas en Node son **de lógica y regresión**, no son pruebas visuales ni de WebView2.
- Chromium no completó la carga de `file://` en el entorno de auditoría. Por ello, **no se ha certificado el aspecto visual ni la paginación** en este entorno.
- El PDF sigue obteniéndose mediante **Imprimir → Guardar como PDF**; no hay generador PDF autónomo. Es preciso revisar márgenes, saltos de página y selección de impresora en Windows.
- Los cálculos y datos del motor 2.9 son orientativos; no se han certificado clínicamente, ni se ha verificado exhaustivamente alérgenos, trazas o dosificaciones.
- Esta entrega sigue siendo un **prototipo HTML para Edge/Chrome**. La aplicación/instalador Windows definitivo requiere una fase posterior.

## 6. Protocolo manual sugerido en Windows

1. Extraer el ZIP en una carpeta nueva; abrir **`index.html`** en Edge o Chrome (no los HTML de `pantallas/` sueltos).
2. Generar un menú a **1.850 kcal**, visitar compra y vista de impresión. Cambiar después el objetivo a **2.300 kcal**: el programa debe impedir abrir/imprimir el menú antiguo y requerir regeneración. Tras regenerar, la impresión debe indicar 2.300 kcal.
3. Generar y guardar ayuno **por recetas**; generar otro de ayuno **por alimentos** y guardarlo. Reabrir ambos y confirmar que recuperan el submodo y el horario correctos.
4. Generar con **proteína** y/o **creatina**. En compra deben figurar alimentos en gramos y suplementos separados con «según etiqueta». Marcar un suplemento y comprobar su aparición en la impresión de compra.
5. Exportar una copia JSON de biblioteca mediante **Ctrl + Alt + B**, volver a importarla y comprobar que funciona. Intentar un JSON manipulado o con ingrediente inexistente: debe rechazarse sin importar ningún elemento del lote.
6. Guardar como PDF e imprimir un menú completo de **7 días × 5 tomas**; revisar saltos de página y legibilidad en una impresora real o PDF local.

## 7. Siguiente paso

Una vez superado el protocolo manual de Windows, incorporar los archivos de interfaz y motor validados al host `.NET 8 / WebView2`, comprobar persistencia y rutas, compilar y preparar el instalador definitivo. Conservar los dos ZIP previos como puntos de restauración.
