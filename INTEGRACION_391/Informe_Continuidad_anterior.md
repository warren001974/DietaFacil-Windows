# Dieta Fácil — Informe de continuidad
11/12/2026 · Windows 3.9.0 → 3.9.1

## 01 / Punto de recuperación — Estado confirmado y documentación

### Base de trabajo
Windows 3.9.0 compilado por el usuario: DIETA_FACIL_WINDOWS_3_9_0.zip. Es la referencia principal; no volver a 3.5.0 ni a 3.8.3 salvo recuperación puntual. 3.9.1 está especificada y aprobada, pero todavía NO implementada.

### Identificación del respaldo
ZIP de 155.493.887 bytes, 1.012 entradas. CRC comprobado sin errores el 11/12/2026. SHA-256: 9baf99ecf93bbd1ca1525aef7f3f66e15602a38c426c17ae9d79902b7fcc1292.

### Contenido
Código fuente, DietaFacil.sqlite, carpeta SALIDA_PUBLICACION, pruebas Node, scripts de construcción e instalador INSTALADORES/DietaFacil_3_9_0_OPTIMIZADO_Setup_Win_x64_Todos_Usuarios.exe. Mantener el ZIP intacto y editar una copia.

### Objetivo del producto
Dietas caseras y económicas que parezcan diseñadas por un nutricionista español para una familia normal. Compra en Mercadona, Lidl, Carrefour o supermercado de barrio. La modalidad por alimentos conserva su orientación deportiva. Medidas caseras prioritarias en TODAS las modalidades.

### Archivos que deben conservarse
Además del ZIP compilado, guardar el ZIP 3.9.0 PARA_COMPILAR, los respaldos 01 y 02, el ZIP 3.8.3, el informe del 1 de diciembre, el Markdown del 26 de noviembre, el PDF DIETA – 1500 calorías 2.pdf y los cinco PDF de pruebas del 11 de diciembre. El informe actual sustituye las especificaciones de suplementación anteriores, no los archivos históricos.

### Límites de recuperación
El ZIP contiene artefactos compilados y el usuario ha generado PDF en Windows. No se ha ejecutado el instalador en este entorno ni certificado su contenido interno, la composición de los productos o la seguridad clínica. No confundir pruebas de software con validación nutricional.

## 02 / Diseño y arquitectura — Elementos que deben mantenerse

### Arquitectura
Windows: C# WinForms, WebView2, .NET 10 autónomo win-x64, interfaz HTML/CSS/JS local https://dietafacil.local. Inno Setup. Motor offline-first. Persistencia documentada en %LOCALAPPDATA%\DietaFacil\Windows\V3\WebView2. Mantener el origen y directorio de datos para no perder menús.

### Archivos clave
DietaFacil.Windows/Content/motor_29.js: generación y cálculo; motor_29_catalogos.js: catálogo histórico; catalogo_maestro_38.js: catálogo exportado; aplicacion.js: estado, generación, impresión y lista de compra; fase3_vistas.js: vistas; index.html: interfaz; MainWindow.cs: contenedor nativo. Revisar también puente, integridad, estilos y configuración.

### Base maestra
237 alimentos, 734 recetas, 726 familias y 2.816 ingredientes. 207 recetas nuevas calculadas estimativamente, 978 registros asociados. La aplicación usa exportaciones JavaScript: cambiar SQLite por sí solo no actualiza el menú. Conservar referencias y trazabilidad, sin mostrar códigos internos al usuario.

### Cálculo aprobado
Mifflin-St Jeor: 10 × peso kg + 6,25 × altura cm − 5 × edad + 5 (hombre) o −161 (mujer). Factores 1,2 / 1,375 / 1,55 / 1,725 / 1,9. Déficit 15 %, mantenimiento 100 %, superávit 10 %; ajuste manual. Tolerancia orientativa diaria ±5 %, por comida ±10 % cuando proceda. No sacrificar calidad ni raciones por exactitud artificial.

### No regresiones
Conservar diseño, biblioteca, guardado/importación, lista de compra y marcar todo, PDF, arranque optimizado, restricciones, ayuno y Keto. Mantener privacidad local. Android 2.2.2 visualmente confirmado; 2.2.3 corrección energética, 2.3.0 piloto. Portar después de aprobar Windows; guardar firma Android privada y contraseña por separado. Importación de recetas PDF revisable: fase futura.

## 03 / Suplementación 3.9.1 — Especificación definitiva aprobada — máxima prioridad

### Cambio fundamental
Dentro/fuera NO significa dentro/fuera de las calorías. En ambos casos las calorías y macros de todos los suplementos cuentan en el objetivo diario. Dentro: sustituir una toma ordinaria. Fuera: añadir una toma sin sustituir comidas. La creatina nunca sustituye una comida.

### Configuración independiente
Proteínas e hidratos: selección, cantidad, unidad doméstica, energía y macros por toma según etiqueta/configuración, momento de consumo y modalidad independiente (sustitutiva o adicional). Permitir juntos en una misma toma o separados en distintas tomas. Creatina siempre aparte, incluso si es el único suplemento; contabilizar aporte si lo tiene. No inventar dosis ni kcal.

### Ejemplo de uso
Batido de hidratos por la mañana y proteína por la tarde. Con tres tomas elegidas, ambos dentro y separados: una comida ordinaria y dos batidos. Ambos fuera y separados: tres comidas y dos batidos. Uno dentro y otro fuera: dos comidas y dos batidos. Ambos juntos dentro: dos comidas y una toma combinada. Creatina no modifica estos recuentos.

### Algoritmo propuesto
Agrupar por toma explícita y modalidad, no solo por nombre de suplemento. N = tomas solicitadas; S = número de tomas sustitutivas distintas; A = número de tomas adicionales distintas. Comidas ordinarias = N − S; tomas totales = N + A (creatina aparte). Presupuesto de alimentos = objetivo − suma energética de todos los suplementos. Repartir ese presupuesto entre comidas ordinarias; recalcular totales una sola vez.

### Validaciones
Impedir horarios incompatibles, sustituciones de tomas inexistentes, cantidades negativas o presupuesto inviable. Comprobar raciones y equilibrio nutricional; con una sola comida ordinaria o batidos que no son sustitutivos completos, advertir y no generar un plan desequilibrado. Respetar ventana de ayuno, límites Keto y restricciones/alérgenos. Los batidos no equivalen automáticamente a una comida completa.

### Persistencia y visualización
Mostrar cada batido en su momento y modalidad, cantidad, kcal y macros; creatina aparte. Resumen diario: alimentos + suplementos = total. Guardar configuración y plan; reflejar en PDF y lista de compra. Migración de planes antiguos: conservarlos y distinguir su semántica original, no reinterpretarlos silenciosamente.

## 04 / Evidencia de las pruebas reales — Cinco PDF generados el 11/12/2026

### Suplementos: comportamiento antiguo
PDF integrado5: dentro, lunes 1.177,4 kcal de alimentos + 326 de suplementos = 1.503,4. PDF .6pdf: fuera, lunes 1.500,6 + 326 = 1.826,6. Ambos muestran batido de proteína, hidratos y creatina bajo “Suplementos registrados por separado”, sin dosis ni horario. El antiguo cálculo es coherente con su lógica anterior, pero INCORRECTO respecto a la nueva especificación.

### Sin suplementos
PDF integrado: económicas, 1.499,1–1.507,4 kcal. integrado1: tradicionales, 1.497–1.500,7 kcal. integrado3: deportiva, 1.483,4–1.528 kcal. Todos: siete días, cuatro tomas, objetivo manual 1.500 kcal. Valores estimados por la aplicación, no verificación clínica.

### Hallazgos culinarios
Económicas: lunes sándwich desayuno y cena más tostadas en merienda; jueves tostadas de sardinas como comida; viernes bocadillo de queso y zanahoria; sábado huevos cocidos con ensalada y pan. Tradicionales: desayunos de sardinas o lomo, meriendas de natillas/arroz con leche/manzana asada de preparación individual, mollete de 20 g. Con suplementos: lunes lomo en desayuno y comida. Priorizar alternativas más naturales.

### Presentación
PDF deportivo muestra HEREDADO_PENDIENTE_REVISION, USDA_COTEJADO_CONDICIONAL y COMERCIAL_O_EDITORIAL_CONDICIONAL dentro de cantidades. Eliminar estos códigos y nombres técnicos redundantes (p. ej. English walnuts), conservarlos internamente. Los cinco PDF muestran título “Dieta Fácil 3.0 — Prototipo integrado” y URL local: limpiar encabezados/pies, conservar advertencias. Los PDF de recetas no distinguen colección en portada: mejora propuesta.

### Pruebas previas
Informe_390.txt: matriz 30/31, fallo económicas 2.800 kcal/3 tomas; 978 ingredientes revisados, 769 convertidos, 1.028 cantidades ajustadas, 40 comidas y 5 alternativas. En revisión previa del ZIP compilado se comunicaron 40/40 pruebas de calorías/flujo/integridad, 25/25 motor original, 84 generaciones y 6 bloqueos Keto de suplementos; 27 restricciones correctas, 8 bloqueos y un caso yogur de soja/sin lácteos pendiente de revisar. Son resultados históricos, no reejecutados al elaborar este informe.

## 05 / Calidad de las dietas — Reglas de selección para la próxima revisión

### Caseras y tradicionales
Platos españoles de toda la vida: lentejas, garbanzos, paella, pollo al ajillo, albóndigas, tortilla de patatas, estofados, merluza en salsa, sopas y guisos. Aptos para cocinar para toda la familia. Desayunos repetibles: café con leche, tostadas, tomate, jamón, aceite, mermelada y fruta. Meriendas de yogur, fruta, bocadillo razonable o leche; postres sencillos.

### Sencillas y económicas
Una sola colección, no separar sencillas de económicas. Pocos ingredientes, poco trabajo, plancha/horno/guisos sencillos, conservas y congelados. Priorizar pollo, pavo, cerdo, huevos, merluza, caballa, sardinas, atún, legumbres, arroz, pasta, patata y verduras habituales. Evitar por defecto tofu, hummus, quinoa, chía, tempeh, cuscús y preparaciones poco habituales. Salmón opcional con alternativas recalculadas. Coste cualitativo, no precios actuales.

### Por alimentos
NO cambiar orientación deportiva: claras, huevos, avena, queso fresco batido, pollo/arroz repetibles, pavo, pasta, patata, atún, frutos secos y suplementos solo si se eligen. Conservar lógica 3.9.0 salvo cambios transversales de suplementación, medidas y presentación.

### Selección culinaria
Filtrar restricciones primero. Elegir combinaciones lógicas y después ajustar cantidades, guarniciones y complementos. Evitar abuso de bocadillos, tostadas y proteína repetida en el mismo día en las dos colecciones; permitir desayunos repetidos. Incluir fruta y verdura, lácteos si se toleran, y variedad semanal. No forzar recetas raras ni raciones gigantes.

### Medidas caseras en todas
Primero unidad doméstica y después gramos/ml: 1 yogur (125 g), 2 huevos, 1 vaso de leche, cucharadas de avena, latas escurridas, filetes, piezas. Distinguir seco/crudo/cocido/escurrido. Evitar fracciones absurdas y equivalencias inconsistentes. Recalcular si se redondean cantidades; 3.9.0 solo mejoró la presentación sin redondeo interno adicional. Si no hay equivalencia fiable, mostrar gramos. Normalizar aceite en masa/volumen sin equipararlos automáticamente.

### Datos nutricionales
El informe 01/12 advierte de fibra incompleta, hidratos disponibles no armonizados y 0 fichas autorizadas para producción en nutricion_integrada_v1. Revisiones posteriores no equivalen a certificación. Conservar trazabilidad, comprobar discrepancias y excluir valores desconocidos en Keto cuando sea necesario.

## 06 / Plan de ejecución — Orden recomendado para continuar sin perder trabajo

### 1. Recuperar
Extraer el ZIP 3.9.0 compilado a nueva carpeta. Verificar SHA-256 y CRC, SQLite integrity_check y foreign_key_check. Comparar recursos fuente/publicación. Hacer copia de seguridad de datos del usuario y no ejecutar scripts antiguos sobre la única base.

### 2. Implementar suplementación
Revisar motor_29.js (extraSuplementos, supplementList, supplementTotals, suppArrangement, contabilizacion, generación histórica y catálogo maestro), aplicacion.js y fase3_vistas.js. El modelo actual usa una estructura extraSuplementos singular: adaptar consumidores para varias tomas sin doble cómputo. Revisar alternativas, sustituciones, persistencia, filtros y lista de compra. Cambiar etiquetas de configuración, sin rediseñar la interfaz.

### 3. Depurar recetas y PDF
Reclasificar tipos de comida de ambas colecciones, priorizar platos y complementos habituales; evitar modificar el catálogo deportivo. Corregir nombres y equivalencias domésticas; actualizar exportación JS si se modifica SQLite. Limpiar impresión, mantener advertencias; verificar que navegador/WebView2 no añada título y URL.

### 4. Matriz de aceptación
Probar 1.200, 1.500, 1.800, 2.000, 2.225, 2.500, 2.800 y 3.000 kcal como escenarios técnicos, 3/4/5 tomas, siete días, tres estilos; añadir ayuno y Keto. Probar sin suplementos, solo creatina, solo proteína, solo hidratos, juntos/separados, ambos dentro/fuera, mixtos y creatina añadida. Verificar total kcal/macros, número de tomas, horarios, restricciones, raciones, guardado y exportación. Resolver o informar imposibilidad 2.800 kcal/3 tomas económicas, sin forzar cantidades.

### 5. Compilar y probar
Actualizar versión a 3.9.1 cuando esté implementada. Ejecutar Node en Content/pruebas (PRUEBAS_MASTER_38.js, PRUEBAS_MEDIDAS_382.js, PRUEBAS_SUPLEMENTOS_383.js adaptada a nueva semántica, PRUEBAS_MOTOR_29.js, PRUEBAS_EXCLUSIONES_381.js, PRUEBAS_CALORIAS_350.js y pruebas de flujo/correcciones). Construir con 01_CREAR_INSTALADOR_WINDOWS.cmd en Windows con SDK .NET 10 e Inno Setup. Comprobar instalación, menús reales, PDF, lista de compra, persistencia y cierres WebView2. Entregar fuente limpio e instalador identificados.

### 6. Después de aprobación
Trasladar a Android, conservar firma y datos. No avanzar a distribución comercial ni importación PDF antes de consolidar el motor Windows.

## 07 / Instrucción para recuperar el chat — Texto listo para reutilizar

### Mensaje de arranque
“Continúa Dieta Fácil desde el ZIP compilado Windows 3.9.0 y este informe de continuidad del 11/12/2026. Implementa la versión 3.9.1 siguiendo la especificación definitiva de suplementación: cada batido puede sustituir una toma o añadirse, juntos o separados, creatina siempre aparte, todas las calorías cuentan en el mismo objetivo. Conserva el generador deportivo y el diseño. Mejora exclusivamente el estilo culinario de las dos colecciones de recetas y las medidas caseras en todas las modalidades. Limpia el PDF. Verifica los cambios con pruebas reales y entrega el ZIP fuente para compilar. No sobrescribas los originales ni declares pruebas que no hayas realizado.”

### Fuentes de este informe
Conversación y decisiones aprobadas el 11/12/2026; DIETA_FACIL_WINDOWS_3_9_0.zip: INFORME_390.txt, INFORME_CORRECCION_SUPLEMENTOS_383.md, RESULTADOS_MASTER_390.txt y RESULTADOS_MEDIDAS_390.txt; Informe_Continuidad_DietaFacil.pdf (01/12/2026, pp. 1–5); INFORME_CONTINUIDAD_DIETA_FACIL_WINDOWS_3_2_2026-11-26.md; DIETA – 1500 calorías 2.pdf (pp. 1–2); cinco PDF Dieta Fácil 3.0 — Prototipo integrado, integrado1, integrado3, integrado5 e integrado.6pdf (pp. 1–7 cada uno).

### Estado final
Informe de continuidad, no entrega de código nuevo. 3.9.0 sigue siendo la última versión compilada disponible; 3.9.1 es la siguiente tarea. Las reglas de agrupación, migración y validación se documentan como propuesta de implementación para cumplir las decisiones del usuario. No se han modificado los archivos originales.
