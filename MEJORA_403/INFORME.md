# Dieta Fácil Windows 4.0.3 — Consolidación técnica

Fecha: 24/12/2026. Base: 4.0.2 edición visual, comprobada por el usuario. Candidato a cierre de Windows; la compilación real aún no está verificada.

## Cambios realizados
- Versión 4.0.3 (archivo 4.0.3.0) en proyecto, manifiesto nativo, interfaz, título, instalador y ambos scripts.
- WinForms usa Core y WinForms de WebView2, no WPF. Se elimina únicamente la referencia WPF antes de ResolveAssemblyReferences en MSBuild, sin ocultar MSB3277 ni cambiar de paquete. Solución basada en el problema documentado en https://github.com/MicrosoftEdge/WebView2Feedback/issues/5219 y https://github.com/dotnet/winforms/issues/13358. Confirmar en la compilación Windows. No se suprimen DLL manualmente.
- Se refuerza el control de versión del ejecutable tanto en compilación normal como en SoloInstalador. Se comprueba la presencia de Core, WinForms y WebView2Loader y la coincidencia del conjunto de archivos de Content con el manifiesto, además de hashes. Si queda WPF se avisa. Conservamos .NET 10, paquete 1.0.2903.40 y AppId.
- El instalador excluye DietaFacil.pdb y tres XML de documentación WebView2; siguen disponibles si se generan en SALIDA_PUBLICACION. En la 4.0.1 compilada sumaban aproximadamente 0,83 MB sin comprimir. No se promete una reducción equivalente del instalador comprimido. No se borran archivos de instalaciones anteriores. El fuente conserva todas las pruebas e informes históricos.
- Se incluyen guía de continuidad, auditoría estática reproducible y resultados. No se modifica la lógica nutricional, la navegación ni el estilo. JS, CSS, imágenes, SQLite, StartupCover.cs, Program.cs y UpdateChecker.cs idénticos a la 4.0.2. MainWindow solo cambia textos de versión. Las páginas HTML solo cambian la versión.

## Resultados actuales
- Matriz semanal de recetas rápidas/económicas, tradicionales y modalidad por alimentos deportiva: 72 escenarios por semilla 17 y 93; 139/144 correctos (96,53 %). Semilla 17: 69/72; semilla 93: 70/72. Todos los casos 1.200–2.500 kcal se generan correctamente; cinco bloqueos controlados con 2.800–3.000 kcal y tres tomas, idénticos a los cinco casos históricos 3.9.8. Desviación máxima 4,9233 %. No se relajan raciones ni restricciones. La matriz comprueba duración, número de tomas y tolerancia de energía, no certifica la calidad de cada plan.
- Keto focal tres tomas: 27/27; máximo 25,6 g de hidratos y desviación máxima 3,13 %. Se mantiene aplazado Keto con suplemento sustitutivo. No es una certificación clínica.
- Motor maestro: 23 comprobaciones OK antes del límite de 90 s; se ejecutaron después las ocho restantes mediante PRUEBAS_MASTER_RESTANTES.js (8/8). En conjunto 31/31 comprobaciones, no una ejecución única completa. La primera batería terminó por tiempo, no por fallo de una aserción. El script separado reproduce los ocho casos finales.
- Exclusiones: 28 planes OK, ocho bloqueos preventivos, ningún incumplimiento impreso en los 36 escenarios de generación; la fase posterior de alternativas agotó el límite de tiempo y queda incompleta. No se certifican alergias ni trazas.
- 20 procesos completados con código 0, incluyendo dos matrices (que registran bloqueos), prueba focal Keto, las ocho comprobaciones restantes del maestro y representación HTML del PDF. Dos procesos parciales con código 124. Véanse logs y códigos de salida adjuntos. Los resultados no equivalen a ejecución real de Windows.
- SQLite: integrity_check OK, foreign_key_check sin incidencias. Manifiestos regenerados; la auditoría estática simula publicación y detecta recurso modificado, ausente y sobrante. No se ha compilado .NET ni ejecutado PowerShell, Inno Setup o WebView2 nativo; la solución MSB3277 y los cambios de empaquetado requieren validación real.

## Aceptación final
Compilar en carpeta nueva, verificar si desaparece MSB3277, comprobar que el instalador se crea, abrir SALIDA_PUBLICACION/DietaFacil.exe y revisar navegación y diseño, generación y biblioteca anterior. No borrar el respaldo 4.0.2. Tras aceptación, consolidar la copia Windows y abordar Android respetando la clave de firma original. No se incluye instalador compilado en este ZIP.
