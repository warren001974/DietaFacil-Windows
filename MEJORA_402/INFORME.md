# Dieta Fácil Windows 4.0.2 — Edición visual

Base: 4.0.1 revisión de navegación C, confirmada por el usuario en Windows como correcta. Objetivo: mejorar la estética, no modificar cálculos ni añadir funcionalidades.

## Cambios
- `fondo_transicion_402.jpg`: fondo marfil y verde salvia, con composición circular basada en la fotografía de verduras que ya estaba incluida; 1440 × 900, aproximadamente 107 KB. Se usa sin conexión en ambas cubiertas.
- `StartupCover.cs`: cubierta nativa de inicio con fondo compartido, tarjeta, tipografía y un indicador estático de espera. Conserva los eventos y la visibilidad de la revisión C; no inventa porcentajes ni añade un tiempo mínimo.
- `index.html`: misma coordinación y elementos `navigationWait`, `busy` y sus mensajes dinámicos; nuevas tarjetas, marca, barra indeterminada con soporte de movimiento reducido y adaptación a dimensiones de ventana.
- `estilo_402.css`: retoques visuales en los diez paneles, sin cambiar sus controles, rejillas ni scripts. `marca_402.svg`: marca de manzana y hoja, sin número de versión obsoleto. Se mantienen los recursos originales.
- Se actualiza la versión del ejecutable, el manifiesto nativo, el instalador y ambos scripts; versión de archivo 4.0.2.0. No se toca AppId, origen virtual, ni rutas de almacenamiento. Sin binarios antiguos.

## Validación
16 baterías Node terminadas con código 0; registros en esta carpeta. MASTER_38: 31/31; NAVEGACION_401C: 13/13. Pruebas estáticas de recursos, scripts, IDs y controles en 11 HTML. Los archivos JS de producción, SQLite y catálogos permanecen idénticos al ZIP base. La publicación simulada se verifica contra las exclusiones reales de .csproj y ambos manifiestos. No se ha compilado C# ni ejecutado PowerShell, Inno Setup o WebView2 real; Chromium para la vista de prueba alcanzó el límite de tiempo y no se obtuvo captura. La validación estética y de escalado DPI en Windows es imprescindible. La advertencia WindowsBase y el problema Keto con suplemento sustitutivo quedan fuera de esta edición. El PDF no cambia.

## Instalación y aceptación
Exportar una copia de los menús, cerrar otras instancias, extraer en carpeta nueva y ejecutar `01_CREAR_INSTALADOR_WINDOWS.cmd`. Probar `SALIDA_PUBLICACION\DietaFacil.exe`, título «Dieta Fácil 4.0.2 · edición visual». Revisar fondo, arranque, navegación Inicio→Objetivo→Configuración→Mi semana, menú antiguo y aspecto con ventana maximizada y restaurada. Si todo es correcto, instalar. Si aparece blanco, enviar solo el diagnóstico local desde Archivo. No es una prueba de velocidad ni una modificación nutricional.
