# Corrección puntual Keto de Dieta Fácil 3.9.9

Aplicar únicamente sobre 3.9.9. Cerrar Dieta Fácil y realizar copia de seguridad de la biblioteca. Descomprimir este ZIP dentro de la carpeta DIETA_FACIL_WINDOWS_3_9_9 (la que contiene SALIDA_PUBLICACION y 01_CREAR_INSTALADOR_WINDOWS.cmd), aceptando sobrescribir. No borrar archivos de usuario.

Para probar sin instalar: abrir SALIDA_PUBLICACION/DietaFacil.exe. Para actualizar la aplicación instalada: ejecutar 01_CREAR_INSTALADOR_WINDOWS.cmd y usar el nuevo instalador. No utilizar el instalador antiguo del ZIP compilado; no contiene el parche. Los binarios de bin/Release no se modifican en este parche; se regeneran al compilar. La versión visible permanece en 3.9.9: distinguir el instalador corregido por su fecha y guardar por separado.

Cambios: primero se conserva la búsqueda Keto sin repeticiones. Si falla, se reinicia la semana con otras semillas y se permite repetir una receta principal hasta dos veces, inicialmente con tres días de separación y después con al menos un día de por medio. Se mantienen los límites de escala, exclusiones, 35 g de hidratos disponibles y ±5 % de energía. Se generan cinco días cuando se solicitan cinco. Búsqueda acotada a 20 intentos; no hay garantía universal.

Pruebas: desde la raíz del proyecto, ejecutar `node CORRECCION_KETO_399/PRUEBAS_KETO.js DietaFacil.Windows/Content`. Resultados adjuntos. Los datos nutricionales, diseño y ejecutables nativos no se cambian. Pruebas JavaScript, no ejecución Windows.
