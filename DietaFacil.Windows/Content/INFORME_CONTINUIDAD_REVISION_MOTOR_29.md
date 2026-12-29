# DIETA FÁCIL 3.0 — INFORME DE CONTINUIDAD

**Fecha:** 26 de noviembre de 2026  
**Entrega:** Fase 3 revisada: conexión y comprobación técnica del motor nutricional Windows 2.9.  
**Naturaleza:** prototipo HTML local para probar en Windows; **no** ejecutable/instalador Windows definitivo; **no** herramienta nutricional homologada clínicamente.

## 1. Objetivo acordado

Conectar el motor nutricional de Dieta Fácil Windows 2.9 a los diseños de la versión 3.0 para que las dietas calculadas no dependan del contenido de demostración. Mantener todos los diseños aprobados y la 2.9 como respaldo. **La lista de la compra, la exportación PDF y la impresión se revisarán funcionalmente en una fase posterior**, antes del empaquetado para Windows.

## 2. Archivos de partida y salvaguarda

- Fuente principal de nutrición: `DIETA_FACIL_WINDOWS_2_9_MARMOL_ELEGANCE_CORREGIDA_PARA_COMPILAR(1).zip`. SHA-256: `d21797beb64ac77df1d186cecf1b7b7323bf8639c869533a562d4cd402d6f825`.
- Base visual y conexión ya iniciada: `DIETA_FACIL_3_0_FASE_3_MOTOR_2_9_INTEGRADO_PARA_PROBAR(1).zip`.
- Se ha trabajado sobre **una copia** de la Fase 3. No se han editado ni sobrescrito los ZIP 2.9 ni Fase 3 originales.
- Las **10 pantallas** (`pantallas/`) y **10 ventanas** (`ventanas/`) de la Fase 3 revisada son **idénticas, byte a byte**, a las del paquete recibido. No se ha modificado la presentación visual aprobada.

## 3. Conexión existente, verificada sobre el código

- `motor_29_catalogos.js`: catálogo original integrado en la Fase 3 (201 alimentos, 573 perfiles iniciales con energía positiva y 80 recetas Keto; los filtros QA posteriores reducen los elementos utilizables, por lo que estos números **no** representan el recetario apto para todas las restricciones).
- `motor_29.js`: generador para recetas, alimentos, ayuno y Keto; pesos, calorías y macronutrientes basados en las fichas catalogadas. Emite una estructura `MOTOR_29` consumida por la aplicación 3.0.
- `aplicacion.js`: centraliza el estado de la semana generada; conserva la procedencia; descarta los antiguos planes ilustrativos como fuente de exportaciones nutricionales.
- `fase3_vistas.js`: inserta los resultados del motor en los paneles de semana y enseña los ingredientes, gramos y estimaciones calóricas.
- `datos_fase2.js`: **se mantiene solamente por compatibilidad con el prototipo visual heredado**. No se utiliza para calcular la dieta devuelta por `motor_29.js`. Abrir un HTML suelto de `pantallas/` puede mostrar contenido ilustrativo; **abrir siempre el `index.html` de la carpeta principal**.

## 4. Correcciones aplicadas en esta revisión

1. **Alimentación vegana en «Por alimentos»:** cuando las combinaciones básicas de supermercado son insuficientes, el generador recurre a otras plantillas ya disponibles en el módulo original 2.9 y filtra cada ingrediente. No se inventan alimentos, valores ni equivalencias nutricionales. La variedad disponible puede seguir siendo limitada.
2. **Creatina sin aporte energético:** ya no aumenta artificialmente el número de tomas ni sustituye un desayuno/merienda. Se registra por separado cuando no existe batido energético, también en Keto.
3. **Sustituciones:** si falla la búsqueda de alternativas, se muestra un error controlado y el plan permanece intacto.
4. **Menús ilustrativos:** se ha retirado una ruta de construcción de planes demostrativos inaccesible en `aplicacion.js`; las exportaciones siguen exigiendo procedencia `MOTOR_29`.
5. **Suplementos:** texto aclaratorio «registrados por separado», para no etiquetar como «fuera de la dieta» los suplementos sin calorías configurados como incluidos.
6. **Pruebas reproducibles:** se incorpora `pruebas/PRUEBAS_MOTOR_29.js`, ejecutable opcionalmente con Node.js; el programa no necesita Node.js para abrir `index.html`.

## 5. Comprobaciones realizadas

- **25 verificaciones del motor superadas:** recetas (3/5 tomas; 5/7 días; económicas, rápidas, tradicionales), alimentos, ayuno por recetas/alimentos, vegetariana, vegana por alimentos, exclusiones, Keto (3/5 tomas; 5/7 días), suplementos de proteína dentro/fuera, creatina sola en tres modalidades, alternativas, bloqueos Keto y rechazos de entradas inválidas.
- Los escenarios comprueban que cada toma normal contiene ingredientes identificados, cantidades positivas y energía calculada; las cantidades de cada comida se cotejaron con la ficha por alimento del catálogo. Los resultados normales analizados presentan diferencias inferiores a aproximadamente **1 kcal por comida**, atribuibles al redondeo.
- Se verificaron **21 archivos HTML**, **40 scripts JavaScript embebidos**, **31 referencias a scripts externos** y **8 scripts JS independientes**: sin errores sintácticos ni referencias faltantes en los archivos inspeccionados.
- **20 archivos visuales** comprobados sin modificaciones byte a byte.
- No se ejecutó el navegador de Windows: el Chromium de este entorno bloquea tanto `file://` como la conexión local `localhost`. Por tanto, las pruebas automáticas de cálculo **no** sustituyen las pruebas de navegación y visualización en el ordenador del usuario.

## 6. Limitaciones relevantes

- Los cálculos son **estimaciones basadas en el catálogo heredado**; no se ha verificado clínicamente la composición de cada alimento o receta. No son dietas prescritas por un profesional.
- Las exclusiones son **culinarias**, no garantizan la ausencia de alérgenos, trazas o contaminación cruzada.
- Las medidas caseras son aproximaciones; la referencia del cálculo son los gramos y fichas del catálogo.
- La modalidad Keto utiliza una matriz experimental con datos incompletos; conserva sus controles técnicos, pero no es una dieta terapéutica validada.
- La modalidad «Alta en proteínas» **no tiene un generador diferenciado** en el motor original y se rechaza; nunca se simula.
- La variante vegana por alimentos dispone de poca variedad en las plantillas elegibles; no se ha certificado su adecuación nutricional a largo plazo.
- El programa mantiene funcionalidades preparadas de lista de la compra, biblioteca, impresión y PDF de la Fase 3, pero **su validación funcional con Edge/Chrome e impresoras de Windows queda pendiente**.
- La aplicación 3.0 aún no está empaquetada como `.exe` ni como instalador; el ZIP se abre en un navegador.

## 7. Cómo probar esta entrega

1. Extraer **todo el ZIP** en una carpeta nueva de Windows.
2. Entrar en `DIETA_FACIL_3_0_MOTOR_2_9_INTEGRADO_FASE_3` y abrir **`index.html`**, preferiblemente con Edge o Chrome.
3. Introducir un perfil válido (adulto, peso entre 30 y 250 kg, altura entre 120 y 230 cm); establecer objetivo entre 1.200 y 4.000 kcal; elegir 5/7 días y 3/5 tomas.
4. Generar «Por recetas» y «Por alimentos» y verificar que se ven nombres, ingredientes y cantidades concretas, macronutrientes por comida y total diario; cambiar objetivos y regenerar.
5. Probar restricciones, vegetariana/vegana, ayuno y Keto, observando advertencias y rechazos. No presentar el resultado como prescripción sanitaria.
6. Conservar los dos ZIP originales en una carpeta de respaldo. **No sustituir la 2.9 instalada.**

Para verificar la lógica mediante Node.js, desde la carpeta principal ejecutar `node pruebas/PRUEBAS_MOTOR_29.js`. Estas pruebas son opcionales para el usuario final.

## 8. Próxima fase — pendiente de abordar

1. **Lista de compra:** comprobar suma de ingredientes de todas las tomas, duplicados por ID, diferencias de estado (crudo/cocido), selección y cantidades netas.
2. **PDF:** contrastar los siete/cinco días, unidades, macronutrientes, suplementos, datos identificativos y saltos de página con la semana en pantalla.
3. **Impresión:** validar Edge/Chrome y una impresora física o virtual de Windows; tratar cancelaciones y errores.
4. **Host definitivo Windows:** incorporar a .NET 8/WebView2, guardar/importar con selectores nativos, persistencia segura, empaquetado y pruebas de instalación.
5. **Seguridad nutricional:** auditoría de todas las fichas, evaluación profesional de restricciones y trazabilidad antes de distribuir dietas a terceros.

**Estado al cierre:** conexión nutricional operativa en pruebas de motor; presentación y experiencia Windows **pendientes de validación**. Respaldo 2.9 conservado.
