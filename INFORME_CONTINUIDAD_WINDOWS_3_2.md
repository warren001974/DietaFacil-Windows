# Informe de continuidad — Dieta Fácil 3.2 para Windows

**Fecha:** 26-11-2026  
**Estado:** Proyecto instalable preparado; compilación nativa y ensayo Windows pendientes.

## Material utilizado

- `DIETA_FACIL_3_0_FASE_3_2_MARCAR_TODO_COMPRA_PARA_PROBAR.zip`: interfaz 3.2 aprobada, con el motor 2.9 conectado y botón «Marcar todo».
- `DIETA_FACIL_WINDOWS_2_9_MARMOL_ELEGANCE_CORREGIDA_PARA_COMPILAR(1).zip`: base nativa WinForms/WebView2 e icono original.
- Ambos ZIP de origen permanecen intactos.

## Trabajo realizado

1. Copia idéntica de los archivos de interfaz y motor 3.2 a `DietaFacil.Windows/Content` (único elemento nuevo: icono `.ico` extraído de 2.9).
2. Contenedor Windows en C# con WebView2 y origen local `https://dietafacil.local` mapeado a archivos de la instalación.
3. Datos del WebView2 persistentes en `%LOCALAPPDATA%\DietaFacil\Windows\V3\WebView2`, fuera de la carpeta de programa.
4. Restricción de conexiones HTTP/HTTPS externas del contenido. Las dietas no se envían a servidores.
5. Proyecto .NET 10 LTS autónomo (`win-x64`) sin dependencia de .NET instalado en otros equipos.
6. Instalador Inno Setup por usuario, sin elevar privilegios: icono de escritorio opcional, menú Inicio, desinstalador y acceso al programa.
7. Script de construcción por doble clic `01_CREAR_INSTALADOR_WINDOWS.cmd`.
8. Incorporación opcional del instalador oficial de WebView2: versión standalone para instalación totalmente offline, o bootstrapper oficial que necesita Internet si el runtime no está instalado.
9. Menú «Ayuda > Comprobar actualizaciones»: consulta voluntaria de manifiesto HTTPS; por ahora sin servidor configurado.
10. Instrucciones de traspaso de menús guardados desde el navegador mediante copia JSON.

## Motivo para actualizar .NET

La base original empleaba .NET 8, cuyo soporte concluyó el 10/11/2026. Para una distribución nueva se ha preparado .NET 10 LTS. No cambia la lógica nutricional ni los diseños aprobados.

## Verificaciones realizadas en este entorno

- Scripts de la interfaz y del motor sin errores de sintaxis detectados por Node.js.
- 25 pruebas originales del motor: correctas.
- 20 pruebas de consistencia, guardado e importación: correctas.
- 11 pruebas del flujo de aplicación: correctas.
- Comparación de contenido con el ZIP original 3.2: interfaz y motor sin diferencias.

**No verificado todavía:** compilación C# con SDK Windows, compilación del instalador Inno Setup, ejecución del EXE en Windows, comportamiento real de WebView2 con impresión/exportación, actualización y desinstalación en un PC.

## Decisiones de privacidad y actualización

- **Offline-first:** motor y menús funcionan con recursos locales.
- Los perfiles y menús se guardan por usuario y equipo; desinstalar no los elimina automáticamente.
- Actualizaciones online: solo comprobación manual cuando se configure un dominio oficial. No existe aún servidor ni mecanismo de descarga/instalación automática.
- El actual gestor de copias JSON no transfiere automáticamente el perfil desde `file://` a WebView2: se debe exportar e importar.

## Siguiente fase

1. Ejecutar el script de construcción en Windows 11 x64 con .NET SDK 10 e Inno Setup 6.
2. Obtener `INSTALADORES\DietaFacil_3_2_Setup_Win_x64.exe`, instalar y verificar en ordenador de prueba.
3. Validar todas las pruebas de `02_LISTA_DE_PRUEBAS_WINDOWS.txt`.
4. Preparar firma de código para una distribución pública o entre equipos no controlados.
5. Configurar el servidor HTTPS de actualizaciones cuando se disponga de uno, sin incluir dietas ni datos personales.
