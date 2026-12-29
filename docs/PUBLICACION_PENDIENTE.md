# Revisión previa a publicación pública

**Estado: NO AUTORIZADA TODAVÍA.** Preparación local, sin envío remoto.

## Inventario y verificaciones pendientes

- Código propio: confirmar titular de derechos y alcance de MIT; comprobar la procedencia del código heredado.
- Imágenes y marca: las imágenes de `assets/imagenes-compartidas`, los logotipos y otros gráficos no tienen inventario individual de licencias en la entrega; confirmar origen y derechos de redistribución, o sustituir los que no estén acreditados.
- Catálogos: las fuentes incluyen FoodData Central (USDA), CoFID 2021, referencias históricas, referencias comerciales y estimaciones. El catálogo exportado también debe revisarse; excluir únicamente SQLite no resolvería la cuestión.
- FoodData Central declara CC0 y solicita atribución: https://fdc.nal.usda.gov/ .
- CoFID: https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid ; el portal de Quadram describe la Open Government Licence para los datos: https://fnnbri.quadram.ac.uk/help/ . Comprobar la atribución y posibles excepciones antes de publicar.
- BEDCA: https://www.bedca.net/ . Comprobar si existen datos procedentes de esta fuente y sus términos de reutilización.
- Otras fuentes y datos editoriales: cotejar la procedencia, licencia y condiciones de cada recurso, no asumir que el acceso público permite redistribuirlo.
- Dependencias: inventariar WebView2, .NET, Gradle wrapper, AndroidX y herramientas de compilación según plataforma; mantener sus avisos y condiciones. El bootstrapper WebView2 no se incluye en la copia Windows.
- Privacidad: no se detectaron archivos con extensiones usuales de claves privadas; la revisión por patrones no certifica que no existan datos personales o secretos. Inspeccionar además informes históricos, registros y datos antes de enviar.
- Firmas: no subir claves de producción ni depuración; no publicar el APK de pruebas como versión final.
- Autoría: no añadir una licencia MIT global hasta identificar los recursos a los que se aplica y quién puede concederla.

## Antes del primer push

1. Resolver los derechos de cada recurso, retirar o sustituir lo que proceda y comprobar que el proyecto sigue compilando.
2. Limpiar los registros y documentos históricos para publicación, revisar `git status` y el diff de todos los archivos.
3. Generar el fichero de licencia y avisos de terceros con alcance correcto.
4. Recalcular manifiestos y ejecutar pruebas de integridad, compilación y aceptación.
5. Publicar el código y, posteriormente, artefactos de distribución debidamente licenciados y firmados.

Mientras tanto, conserva el proyecto en local o utiliza un repositorio privado como copia de seguridad, previa revisión de datos personales.
