# Dieta Fácil 3.3 · Correcciones para Windows
**Fecha:** 28 de noviembre de 2026. **Estado:** código fuente preparado para compilar en Windows, no instalador ejecutable ya compilado.

## Motivo
La persona usuaria confirmó el funcionamiento general de Dieta Fácil 3.2 instalado en `C:\Program Files\DietaFacil`, pero comunicó que no podía guardar menús en la biblioteca, no le gustaba el icono del escritorio y percibía transiciones lentas. Diseño e impresión aprobados, sin cambios.

## Modificaciones
1. **Guardado de menús en Windows**. Nuevo canal restringido WebView2 entre la página principal local y C#. Los menús, preferencias y estado se almacenan en `%LOCALAPPDATA%\DietaFacil\Windows\V3\Datos\biblioteca.json`. Escritura mediante archivo temporal y sustitución con copia `biblioteca.anterior.json`. La página muestra la confirmación de guardado tras recibir respuesta del host; en caso de fallo informa del error.
2. **Migración**. Si aún no existe el archivo de datos, el programa lee los datos que haya en el perfil local WebView2 anterior y los conserva en el nuevo almacenamiento. Se reutiliza el perfil `%LOCALAPPDATA%\DietaFacil\Windows\V3\WebView2` para no perder la biblioteca previa.
3. **Icono profesional**. Nuevos recursos PNG y `.ico` multirresolución (16 a 256 px) en verde esmeralda, oro, hoja y plato. Integrado en el ejecutable, acceso directo e instalador.
4. **Transiciones**. Se reutilizan las páginas iframe ya visitadas; las vistas no se cargan desde cero en cada acceso. Transición breve de 120 ms y respeto a movimiento reducido. La biblioteca actualiza su listado sin `location.reload()`.
5. **Distribución**. Proyecto .NET 10 LTS y WebView2 conservado; instalador por administración para todos los usuarios, en `{autopf}\DietaFacil` (`Program Files` en un Windows x64 habitual). El mismo `AppId` permite actualizar la edición anterior. Se comprueba que la publicación es 3.3 antes de ejecutar el comando de empaquetado sin recompilar.

## Verificaciones realizadas
- 25 tests automatizados del motor nutricional 2.9.
- 20 tests de integridad, ayuno, suplementos e importación.
- 11 tests de flujo de aplicación.
- 8 nuevos tests con simulación del canal nativo: migración, guardado de un menú real de 5 días, confirmación, recuperación tras reinicio y caché de paneles.
- Integridad SHA-256 del nuevo paquete y sintaxis JS revisada.
- No se ha modificado `motor_29.js` ni `motor_29_catalogos.js`, ni la estructura de datos que genera los planes. Los diseños de los paneles y la impresión permanecen iguales; únicamente se ha actualizado el pequeño script funcional del panel Biblioteca.

**Límite:** no se ha compilado WinForms/WebView2 ni ejecutado el `Setup.exe` en Windows desde este entorno. Las pruebas nativas descritas son simuladas y deben confirmarse en el PC del usuario. La ejecución de Chromium contra páginas locales se ha bloqueado por la política del entorno, por lo que tampoco se afirma una prueba gráfica automatizada.

## Construcción y actualización
1. **Hacer una copia de seguridad**: abrir Dieta Fácil 3.2 y elegir `Archivo > Exportar copia de los menús (.json)…` antes de actualizar, si hay menús. Conservar el instalador 3.2 y el ZIP original.
2. Descomprimir por completo `DIETA_FACIL_WINDOWS_3_3_GUARDADO_ICONO_NAVEGACION_PARA_COMPILAR.zip` en una carpeta nueva.
3. Ejecutar `01_CREAR_INSTALADOR_WINDOWS.cmd`. Es obligatorio volver a compilar .NET; **NO** usar el antiguo `SALIDA_PUBLICACION` ni empezar por `02_SOLO_CREAR_INSTALADOR_WINDOWS.cmd`.
4. Revisar `INSTALADORES\DietaFacil_3_3_Setup_Win_x64_Todos_Usuarios.exe` y ejecutar el instalador. Al compartirlo en otros PC, los datos de las dietas siguen siendo locales y propios de cada cuenta Windows.
5. Abrir la nueva app, generar una dieta, guardarla en Mi biblioteca, cerrar completamente, volver a abrir y recuperarla. Navegar por Inicio, Objetivo, Mi semana, Compra y Biblioteca; comprobar impresión y PDF. Verificar que se ve el icono nuevo.
6. Si Windows muestra el icono anterior por caché, recrear el acceso directo o reiniciar el Explorador de Windows.

## Riesgos y cautelas
- No desinstalar y eliminar manualmente el perfil anterior de WebView2 antes de la migración.
- No borrar `%LOCALAPPDATA%\DietaFacil` durante actualizaciones.
- Aunque el programa permite construir un instalador, la aplicación no tiene firma digital; puede recibir advertencias de SmartScreen.
- Los cálculos del motor 2.9 son estimaciones, no prescripciones médicas ni datos clínicamente homologados.
