# DIETA FÁCIL 3.0 — FASE 3.2: BOTÓN «MARCAR TODO» EN LISTA DE LA COMPRA

**Fecha:** 26 de noviembre de 2026  
**Versión de partida:** `DIETA_FACIL_3_0_FASE_3_1_CORREGIDA_PARA_PROBAR.zip`  
**Entrega:** `DIETA_FACIL_3_0_FASE_3_2_MARCAR_TODO_COMPRA_PARA_PROBAR.zip`  
**Respaldo:** ZIP Fase 3.1 y motor original Windows 2.9, ambos intactos.

## 1. Petición y alcance

Se añade un botón **«Marcar todo»** a la barra de herramientas de **Lista de la compra**. Al marcar todos los productos, el botón pasa a indicar **«Desmarcar todo»**. La selección actúa tanto sobre los ingredientes alimentarios como sobre la sección separada de suplementos. No cambia cantidades, recetas, fórmulas, exportaciones, perfiles ni modalidades.

## 2. Cambios realizados

1. `pantallas/compra.html`: incorporación del botón accesible junto a «Borrar selección», con icono, estado y estilo coherente con la estética aprobada. La barra se distribuye en dos filas en resoluciones de escritorio más estrechas, evitando desbordamientos. El panel de demostración conserva su propio funcionamiento independiente.
2. `fase3_vistas.js`: gestión en la vista real de la selección masiva, actualización del contador y del texto, registro de los cambios en el almacenamiento existente y soporte de suplementos. Se conserva la selección individual.
3. `00_LEEME_PRIMERO_FASE_3.txt`: anotación de versión y modo de uso.
4. `INFORME_CONTINUIDAD_FASE_3_2.md`: registro de la modificación y continuidad.
5. `MANIFEST_SHA256.txt`: huellas SHA-256 recalculadas de los archivos del paquete.

**Sin cambios** respecto a Fase 3.1: los 19 HTML restantes de pantallas y ventanas, `motor_29.js`, `motor_29_catalogos.js`, `aplicacion.js`, `integridad.js`, `puente.js`, `datos_fase2.js`, `fase2_semana.js` y `index.html`.

## 3. Pruebas ejecutadas

| Verificación | Resultado |
|---|---|
| `node pruebas/PRUEBAS_MOTOR_29.js` | 25/25 |
| `node pruebas/PRUEBAS_CORRECCIONES.js` | 20/20 |
| `node pruebas/PRUEBAS_FLUJO_APLICACION.js` | 11/11 |
| Chromium, panel de ejemplo: marcar/desmarcar todos los 24 artículos | Correcto |
| Chromium, vista conectada: 2 alimentos + 1 suplemento | Correcto |
| Contador y texto dinámico en las dos vistas | Correcto |
| Volver a marcar un artículo individual tras desmarcar todos | Correcto |
| Barra de herramientas a 1.300 px de anchura de marco | Sin desbordamiento |
| Integridad ZIP y manifiesto SHA-256 | Correcta |

**Nota de alcance:** la prueba de Chromium se hizo con el HTML insertado en una página de pruebas porque la navegación directa a archivos locales está bloqueada por la infraestructura del entorno. No sustituye una comprobación final con Edge/WebView2 en Windows ni una prueba de impresora física.

## 4. Instrucciones de prueba en Windows

1. Extraer este ZIP **en una carpeta nueva**, sin sobrescribir la Fase 3.1.
2. Abrir **`index.html`**, no `pantallas/compra.html` de manera independiente.
3. Generar un menú y entrar en «Lista de la compra».
4. Pulsar «Marcar todo». Deben marcarse todos los productos visibles y el contador debe coincidir con el total.
5. Pulsar «Desmarcar todo». Deben quitarse todas las marcas. Marcar luego un producto manualmente y comprobar el contador.
6. Si hay suplementos, comprobar que el botón también actúa sobre ellos.
7. Con una selección, probar «Guardar selección en PDF» e «Imprimir». Ambas opciones deben conservar la selección actual.
8. Salir y volver a «Lista de la compra» para verificar que los productos marcados se conservan según la persistencia ya existente.

## 5. Situación del proyecto

La Fase 3.2 es una **evolución puntual** de la Fase 3.1 ya validada funcionalmente por el usuario. La lista de compra sigue basada en los gramajes del motor 2.9 y los suplementos siguen sin dosificación calculada. La aplicación definitiva Windows (.NET 8 / WebView2) todavía no está empaquetada. No se realizó ningún cambio en el motor original.
