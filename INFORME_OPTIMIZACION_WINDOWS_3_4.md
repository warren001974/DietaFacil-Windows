# Dieta Fácil Windows 3.4 — Informe de estabilidad y rendimiento

Fecha: 28 de noviembre de 2026

## Objetivo

Optimizar la fluidez de las transiciones entre paneles conservando íntegros los diseños de la edición 3.3.1, su motor nutricional 2.9, el guardado en Mi biblioteca, la lista de compra, la exportación y la impresión.

## Origen del problema en 3.3.1

- Cada primer acceso a un panel crea y carga un `iframe` con su HTML y sus recursos. La versión anterior ocultaba el panel saliente antes de que terminase de cargarse el siguiente.
- Los eventos `ready` y `load` enviaban dos veces el contexto al mismo documento, con posibilidad de ejecutar renderizados redundantes.
- Un panel almacenado en caché recibía el contexto y ejecutaba la sincronización de vistas incluso sin cambios de datos.
- La función `collect()` escribía el estado completo en localStorage y enviaba la operación de persistencia a Windows en cada evento de navegación, aunque el estado fuera idéntico.

## Cambios aplicados

1. La pantalla anterior permanece visible hasta que el iframe entrante termina de cargar y recibe su contexto; después se cambia mediante la transición CSS original.
2. La sincronización de cada iframe se deduplica por **identidad del documento** y **revisión del estado**. Si la dieta cambia o el documento se recarga, se actualiza de nuevo; si sigue igual, se evita una repetición innecesaria.
3. Se detectan las modificaciones reales en el snapshot antes de persistir, evitando escrituras de biblioteca en navegaciones sin cambios.
4. Se respeta la invalidación de planes al cambiar objetivo, configuración o perfil; se conserva el control de coherencia de los cálculos.
5. Se actualiza a versión `3.4.0` en el proyecto Windows, C#, Inno Setup 7 y scripts de compilación. Se conserva el **AppId** y la ruta para actualizar la instalación anterior.
6. Se incorpora `PRUEBAS_RENDIMIENTO_34.js` para comprobaciones automatizadas de la lógica de navegación.

## Resultados de pruebas

- 25 pruebas del motor nutricional 2.9.
- 20 pruebas de validaciones y correcciones.
- 11 pruebas de navegación y persistencia.
- 8 pruebas de guardado y caché Windows simulada.
- 13 nuevas pruebas de navegación: carga diferida, reutilización de vistas, deduplicación, persistencia y recarga real.
- **Total: 77 pruebas automatizadas superadas.**
- Sintaxis JavaScript de archivos externos y scripts insertos en HTML comprobada.
- 30 archivos críticos de la interfaz, motor y recursos gráficos idénticos a los del ZIP 3.3.1, byte por byte; incluyen 10 paneles y 10 ventanas.

## Límites

- Las pruebas usan el motor real y simulaciones del DOM/puente; no miden milisegundos de renderizado de WebView2 en Windows.
- No se ha compilado .NET ni generado el Setup.exe en este entorno. Debe ejecutarse `01_CREAR_INSTALADOR_WINDOWS.cmd` en un equipo Windows con .NET SDK 10 e Inno Setup 7.
- Si el primer acceso a paneles sigue tardando, podría ser necesaria una segunda optimización orientada a carga inicial, imágenes embebidas y medición real de recursos, sin reducir la calidad del diseño.
- **No se ha cambiado el mecanismo de guardado nativo ni los cálculos nutricionales.**

## Prueba recomendada en Windows

1. Copiar antes la biblioteca desde `Archivo > Exportar copia de los menús` y guardar el instalador 3.3.1.
2. Descomprimir este ZIP en carpeta nueva.
3. Ejecutar `01_CREAR_INSTALADOR_WINDOWS.cmd` para recompilar .NET e Inno Setup. **No usar** `02_SOLO_CREAR_INSTALADOR_WINDOWS.cmd` con la publicación de 3.3.1.
4. Instalar `INSTALADORES\DietaFacil_3_4_Setup_Win_x64_Todos_Usuarios.exe` sobre la 3.3.1, cerrada.
5. Probar 10 cambios repetidos entre Inicio/Objetivo/Configuración y entre Mi semana/Compra/Mi biblioteca; comparar con 3.3.1.
6. Confirmar generación de dietas, guardado real, recuperación después de cerrar, selección total en compra, PDF e impresión.
7. Los menús permanecen en `%LOCALAPPDATA%\DietaFacil\Windows\V3\Datos\biblioteca.json` y no se modifican por el instalador.

## Criterio de aceptación

Se podrá considerar 3.4 estable tras una prueba positiva en Windows: menor parpadeo al cambiar de panel, navegación repetida perceptiblemente más fluida y sin regresiones en las funciones aprobadas.
