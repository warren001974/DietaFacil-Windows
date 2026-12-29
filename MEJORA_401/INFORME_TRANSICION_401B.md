# Corrección acumulativa 4.0.1B — transición durante la generación

Base: 4.0.1 compilada y manifiesto corregido. El usuario confirma que sigue apareciendo una pantalla en blanco durante unos segundos. La causa visual en WebView2 real no se ha podido reproducir. Se detectan dos limitaciones en el código: cálculo síncrono en el hilo de la interfaz y retirada del aviso antes de la confirmación de renderizado del destino.

## Cambios
- `generacion_worker.js` ejecuta el motor original en un Web Worker dedicado; no accede al almacenamiento. Si el entorno no admite el worker o falla su carga, el controlador utiliza el cálculo síncrono anterior después de mostrar el aviso. Si supera 120 s, se termina el worker y se avisa sin reemplazar el plan.
- `aplicacion.js` conserva el panel previo y el aviso; espera la confirmación del panel de resultados con token de generación, activa el panel y retira el aviso al siguiente fotograma. Incluye plazo de seguridad de 20 s para el renderizado y evita doble generación. Si falla el renderizado, el menú calculado se conserva y se puede reabrir desde Mi semana.
- `puente.js` confirma únicamente tras aplicar el contexto y encontrar comidas reales renderizadas. `index.html` distingue Generando dieta de Preparando tu semana y aumenta el contraste del fondo del aviso.
- Sin cambios en motor, catálogos, base SQLite ni formato de biblioteca. Se mantiene la versión binaria 4.0.1; el instalador ya creado no contiene esta corrección.

## Aplicación
Cerrar Dieta Fácil. Extraer el parche en la carpeta raíz `DIETA_FACIL_WINDOWS_4_0_1` (la que contiene `SALIDA_PUBLICACION` y `DietaFacil.Windows`). Aceptar sustituciones. Abrir **SALIDA_PUBLICACION\DietaFacil.exe**, no el acceso directo al programa instalado. Generar un menú nuevo y observar la transición. Si se confirma el resultado, `02_SOLO_CREAR_INSTALADOR_WINDOWS.cmd` vuelve a empaquetar el contenido publicado sin recompilar .NET. Hacer copia de seguridad de la biblioteca antes de instalar.

## Pruebas y límites
12 baterías existentes ejecutadas con resultado 0; nuevo test PRUEBAS_WORKER_401.js: equivalencia completa entre worker real de Node con adaptador de API web y motor directo con semilla fija en recetas, alimentos y Keto; simulación de espera hasta confirmación, doble clic, token incorrecto y tratamiento de errores. Chromium bloquea el origen local (ERR_BLOCKED_BY_ADMINISTRATOR). No se ha ejecutado WebView2 ni el instalador real. No se afirma que la pantalla en blanco esté resuelta en Windows hasta confirmación del usuario. La ruta de compatibilidad sigue siendo síncrona.
