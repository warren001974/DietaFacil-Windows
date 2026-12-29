# Dieta Fácil 3.0 — Informe de continuidad, fase 3

**Fecha:** 26 de noviembre de 2026  
**Alcance:** conexión efectiva del generador y los catálogos nutricionales de la versión 2.9 con los paneles HTML modulares 3.0.  
**Estado:** prototipo integrado para probar en Windows con Edge/Chrome, **no ejecutable Windows definitivo** y **no homologado clínicamente**.

## 1. Origen y conservación

Se han inspeccionado los archivos originales de la copia de seguridad `DIETA_FACIL_WINDOWS_2_9_MARMOL_ELEGANCE_CORREGIDA_PARA_COMPILAR.zip`. El generador y sus bases nutricionales se encontraban en el `Content/index.html` de la aplicación 2.9; la integración conserva los algoritmos y la estructura nutricional de ese origen, encapsulados en archivos de JavaScript para la aplicación 3.0.

- `motor_29_catalogos.js`: 573 fichas de recetas activas, 201 fichas de alimentos y 80 recetas del conjunto Keto 2.9, con su matriz europea experimental correspondiente.
- `motor_29.js`: reglas de cálculo, selección de platos, exclusiones culinarias, raciones, energía, macronutrientes, suplementos, generación Keto y adaptador a la semana estructurada 3.0.
- `aplicacion.js`: estado compartido, rutas y menús guardados, lista de la compra, impresión/exportación de la semana completa.
- `puente.js` y `fase3_vistas.js`: adaptación de pantallas aprobadas sin reconstruir sus estilos; ver receta, cambiar y mostrar gramajes reales. La página de compra conserva las cuatro tarjetas visuales, cuyos productos se cargan del plan calculado.
- `pantallas/` y `ventanas/`: diez paneles y diez ventanas secundarias con el diseño previamente aprobado. Algunos prototipos, abiertos individualmente, siguen mostrando datos de muestra: para probar la integración siempre debe abrirse el `index.html` raíz.

No se sobreescribe la versión Windows 2.9 ni sus fuentes originales.

## 2. Funcionalidad conectada

| Función | Situación |
|---|---|
| Perfil, actividad y objetivo energético | El generador 2.9 recibe datos del perfil y el objetivo diario introducido en 3.0. Rechaza objetivos fuera de su rango técnico. |
| Recetas económicas, rápidas y tradicionales | Se aplica el catálogo y la selección por estilo del motor 2.9. |
| Menús por alimentos | Se aplica el generador de combinaciones sencillas y sus gramajes ajustados. |
| Ayuno | Usa el generador de recetas o alimentos y conserva el protocolo y el horario seleccionado. No supone una validación clínica del ayuno. |
| Keto | Se utiliza el generador y la matriz experimental Keto 2.9, con sus límites y rechazos de combinaciones no resueltas. |
| 5/7 días y 3/5 tomas | Los generadores y las pantallas comparten los valores configurados. |
| Medidas caseras, gramos y macros | Disponibles por comida. Las medidas son aproximaciones; las de Keto se aproximan desde los gramajes porque el recetario Keto original no contenía equivalencias caseras. |
| Suplementos dentro/fuera | Dentro: pueden reemplazar una toma; fuera: el aporte se suma por separado al total diario **sin convertirse en una toma extra**. Etiquetas introducidas por el usuario, no verificadas. |
| Cambiar una comida | Hasta tres alternativas obtenidas del propio generador normal, de la misma clase de toma, con límites de desvío energético. El cambio se aplica solo al pulsar Aplicar. Keto bloquea cambios aislados porque pueden incumplir sus límites. |
| Guardar, abrir, duplicar, renombrar, eliminar | Se conserva el plan entero calculado, independiente del menú de demostración. |
| Exportar a PDF e imprimir | Documento A4 con todos los días/tomas, ingredientes, cantidades, energía, macros y suplementos externos, mediante «Guardar como PDF» o impresora del navegador. |
| Lista de compra | Suma los **gramos de cada ingrediente** de todos los días; se muestran cantidades netas orientativas, no equivalencias comerciales ni ajustes por merma. Selección e impresión de productos calculados. |

## 3. Validaciones técnicas efectuadas

### Motor

Pruebas reales del módulo JavaScript de extracción y adaptación de la versión 2.9 con Node.js:

- Recetas, alimentos y ayuno: siete días con tres tomas y siete días con cinco tomas.
- Keto: siete días con tres y cinco tomas; también semana de cinco días/cinco tomas.
- Semana de cinco días/tres tomas y exclusiones culinarias como «sin pescado», «sin huevo» y «sin lácteos»; alimentación vegetariana y vegana.
- Suplemento dentro y suplemento fuera del objetivo; en ambos casos se mantiene el número de tomas solicitado.
- Rechazos correctos de objetivos fuera del rango técnico y de la variante «Alta en proteínas» no implementada de forma diferenciada en la fuente original.
- Alternativas de recetas y de comidas por alimentos, sin sustituir el registro hasta la confirmación.

### Integración visual

Pruebas automatizadas con navegador Chromium, mediante páginas cargadas en un entorno simulado por restricciones de apertura local del entorno de pruebas:

- Inicio → Objetivo → Configuración (5 días/5 tomas) → Por recetas → Semana real.
- «Ver comida»: ingredientes caseros y gramajes del motor.
- «Cambiar»: 3 alternativas obtenidas del motor, selección y aplicación.
- Guardar en la biblioteca (semana con 25 tomas) y preparar documento A4 con 5 días/25 comidas.
- Lista de la compra: productos agregados a partir del mismo plan, marcas de selección funcionales.
- Duplicar menú y abrirlo manteniendo los datos completos; copias con identificadores distintos, mismo contenido inicial.
- Por alimentos y Keto: pantalla de semana real sin errores JavaScript en los recorridos probados.

**No equivale a una certificación de funcionamiento en el ordenador del usuario ni a pruebas de impresión con una impresora física.** Debe abrirse y probarse el ZIP en Windows.

## 4. Límites y precauciones que siguen vigentes

1. Los catálogos originales 2.9 contienen fichas heredadas, fuentes históricas y datos **no aprobados para publicación clínica**; los valores de calorías/macronutrientes son **estimaciones**. No se ha validado externamente cada receta, cada categoría de alimento ni la coherencia diaria de los objetivos nutricionales.
2. Los filtros actuales actúan como **exclusiones culinarias de selección**. **No garantizan la ausencia de alérgenos o trazas**, contaminación cruzada, ni aptitud para celiaquía o alergias alimentarias.
3. El módulo Keto mantiene sus supuestos experimentales (hidratos estimados, composiciones incompletas o en revisión), y no se debe considerar un tratamiento o dieta supervisada.
4. Los suplementos dependen de valores que introduce el usuario; no se comprueba la información de etiquetas, seguridad, dosis, interacciones o contraindicación médica.
5. Las medidas caseras son aproximadas y algunas recetas originales ya presentan sus medidas como raciones o fracciones de unidades; en recetas normalizadas se muestran también los pesos de cálculo. Especial atención a las equivalencias Keto generadas como aproximación.
6. Las listas de la compra son cantidades netas según ingredientes, no cantidades a comprar en envases; falta modelar mermas y tamaños comerciales. La agrupación visual por categorías es aproximada.
7. La configuración del ayuno se almacena y acompaña al menú, pero el motor 2.9 no garantiza un diseño terapéutico individualizado ni distribuye las tomas por horas exactas.
8. «Alta en proteínas» no está implementada como una modalidad separada del motor original, y se rechaza en vez de calcular un resultado ficticio.
9. En Keto se bloquean sustituciones locales para no incumplir el reparto y el límite de hidratos del generador. La regeneración rehace la semana, no la sustituye parcialmente.
10. Para **entregar dietas a terceros**, antes sería necesaria validación profesional de la nutrición, restricciones, seguridad, rotulado, privacidad y marco normativo. Los PDF ya son completos y exportables desde el navegador, pero se identifican como pruebas orientativas, no prescripciones.
11. La navegación sobre `index.html` es HTML+JavaScript local, **todavía no empaquetada como aplicación Windows `.exe`** ni conectada a un diálogo nativo de Guardar archivo.
12. La ilustración del logotipo lateral heredado muestra la marca de versión «2.9» en algunas pantallas. Está pendiente reemplazar el activo visual por la marca 3.0 en la fase de empaquetado, sin alterar el diseño aprobado.

## 5. Próximos pasos

1. Probar el ZIP de fase 3 en Windows con Edge/Chrome, especialmente modalidades, menú guardado, lista de compra y exportación PDF/impresora.
2. Auditar la integridad nutricional de las bases originales y definir un mecanismo de validación de ingredientes, alérgenos, fuentes, cantidades, tolerancias energéticas y resultados por objetivo. Evitar la publicación de planes con datos no aprobados.
3. Revisar exhaustivamente los controles y la presentación de todos los paneles y ventanas en 1366×768, 1535×1024 y 1920×1080 en Windows real.
4. Integrar la interfaz HTML 3.0 en el host .NET/WebView2 de Windows, con persistencia local fiable, selector de carpetas/archivos nativo, impresión/guardado PDF y gestión de excepciones.
5. Crear instalador o paquete compilable y someter el ejecutable a pruebas de instalación y distribución. Mantener la copia 2.9 intacta hasta validar 3.0.

## 6. Archivos de entrega

Paquete: `DIETA_FACIL_3_0_FASE_3_MOTOR_2_9_INTEGRADO_PARA_PROBAR.zip`.

Dentro: `DIETA_FACIL_3_0_MOTOR_2_9_INTEGRADO_FASE_3/index.html`, scripts del motor y catálogos, HTML aprobados, este informe y las instrucciones de inicio.
