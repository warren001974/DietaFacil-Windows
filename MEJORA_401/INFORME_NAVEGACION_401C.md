# Dieta Fácil 4.0.1 — revisión de navegación C

## Motivo
El usuario observa blanco al arrancar, al pasar de Inicio y perfil a Objetivo diario, de Objetivo diario a Configuración y de Configuración a Mi semana. El problema no se limita al cálculo. No se ha reproducido la pantalla blanca en WebView2 real; las causas identificadas en código son hipótesis técnicas relevantes, no diagnóstico confirmado del compositor.

## Cambios
- `Program.cs` establece `WEBVIEW2_DEFAULT_BACKGROUND_COLOR=FFF5F1E9` únicamente para el proceso antes de inicializar WebView2; `MainWindow.cs` establece el mismo fondo opaco y una cubierta nativa de inicio. El fondo blanco predeterminado y el posible destello temprano están documentados por Microsoft (ICoreWebView2Controller2, SDK 1.0.2849.39). La cubierta HTML permanece mientras se inicializa la biblioteca y el primer panel.
- `aplicacion.js` espera documento completo del destino correcto, descarta `about:blank`, solicita contexto con token de navegación y no activa antes de la confirmación. Mantiene una cubierta no blanca con el nombre de la pantalla hasta dos fotogramas después de activar el destino. Un panel anterior permanece montado; la navegación concurrente se bloquea, y un plazo de seguridad permite recuperarse. Los paneles inactivos son inertes. Se conserva la confirmación de generación y el Web Worker anterior.
- `puente.js` confirma la aplicación de contexto. Inicio, selección de recetas y selección de ayuno aplican estado en el mismo documento sin recargar cuando están integrados. No se modifica la nutrición, la biblioteca, la base ni los catálogos.
- El título de ventana identifica `Dieta Fácil 4.0.1 · revisión de navegación`. FileVersion 4.0.1.1; la versión comercial se mantiene 4.0.1. Los dos scripts de instalador impiden reutilizar la publicación antigua en modo SoloInstalador. No se incluye un ejecutable recompilado.
- Diagnóstico local: `Archivo > Abrir diagnóstico del último arranque`. Registra versión WebView2 y marcas `panel_solicitado_`, `panel_contexto_recibido_`, `panel_contexto_visible_`; sin datos de perfil ni menús.

## Pruebas
13 baterías de regresión terminadas con código 0 y 13 comprobaciones específicas de navegación coordinada; sintaxis JS y de scripts HTML comprobada. La prueba histórica FLUJO_APLICACION falla también en la revisión anterior porque espera eliminar el plan invalidado; la política actual lo conserva. MASTER_38 alcanzó el límite de tiempo y no se considera superada en esta entrega. Chromium bloquea la navegación al origen (ERR_BLOCKED_BY_ADMINISTRATOR). No hay compilación .NET, Inno Setup ni ejecución WebView2 real en este entorno. No se garantiza el resultado visual ni una reducción del tiempo de cálculo; el objetivo es no mostrar blanco durante una espera.

## Aplicación
1. Exportar una copia de los menús. Cerrar Dieta Fácil.
2. Extraer este ZIP en carpeta nueva. Ejecutar `01_CREAR_INSTALADOR_WINDOWS.cmd`, no `02_SOLO_CREAR_INSTALADOR_WINDOWS.cmd`: hay cambios en C#.
3. Abrir **SALIDA_PUBLICACION\DietaFacil.exe** (no el acceso directo instalado). Comprobar el título de ventana `revisión de navegación`.
4. Abrir Inicio, pasar a Objetivo, Configuración y generar la semana. Si persiste el blanco, reproducirlo y abrir el diagnóstico desde Archivo; enviar solo `ultimo_arranque.log`. No enviar biblioteca.json ni datos personales. Si funciona, instalar la nueva compilación.
