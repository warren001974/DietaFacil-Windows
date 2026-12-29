# Dieta Fácil 3.4.2 — Optimización de arranque y primera apertura

## Causas observadas en el registro aportado

- WebView2 listo en +455 ms.
- Scripts de index completos en +2557 ms.
- Inicio visible en +4611 ms.
- Primera carga de Objetivo en +18470 ms y Biblioteca en +30726 ms, después de navegación del usuario.
- Estos tiempos son marcas acumuladas, no tiempos individuales ni una medición de bloqueo de interfaz.

## Cambios realizados

1. Sustituimos las imágenes en base64 embebidas en los paneles y dos ventanas por archivos compartidos. Son exactamente los mismos bytes de imagen, sin recomprimir ni redibujar.
2. Los datos del perfil, objetivo, configuración, estilo y ayuno se preparan en almacenamiento local antes de la primera carga de cada HTML, evitando la recarga completa inicial provocada por el puente.
3. En Windows, se inicia Inicio una sola vez una vez recibida la biblioteca nativa (con retorno al estado local en caso de no llegar respuesta), y la lectura de biblioteca no obliga a reescribir los menús en cada arranque.
4. El creador del instalador verifica el nombre de salida de Inno Setup 7 y reconoce la versión publicada.
5. Se conservan las trazas de arranque para comparar.

## Protección de la versión anterior

- El motor 2.9, la integridad nutricional, el guardado nativo y la impresión permanecen sin cambios.
- Se mantiene el identificador de instalación de Inno Setup, la ruta Program Files y la ubicación del archivo de biblioteca.
- La versión 3.4.1 continúa como respaldo; es recomendable exportar la biblioteca antes de instalar.

## Validación

- Pruebas JavaScript originales de motor, flujos y navegación; nuevas comprobaciones de recursos y arranque.
- Comprobación de manifiestos SHA-256 e integridad ZIP.
- No se ha podido ejecutar WinForms/WebView2 en Windows ni realizar mediciones equivalentes en un equipo de usuario desde el entorno de creación.
- La instalación, calidad visual real y mejora de velocidad deben confirmarse en Windows.
