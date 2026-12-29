# Pruebas de aceptación — Windows 4.0 candidata

Antes: exportar menús desde 3.9.9, conservar instalador y respaldo, cerrar todas las instancias. Copiar también `%LOCALAPPDATA%\DietaFacil\Windows\V3\Datos` a una carpeta segura con el programa cerrado.

- [ ] Ejecutar 01_CREAR_INSTALADOR_WINDOWS.cmd y comprobar el nombre 4.0.0, verificación de recursos y salida final sin error. Anotar MSB3277 si aparece.
- [ ] Abrir SALIDA_PUBLICACION/DietaFacil.exe. Comprobar perfil, objetivos y biblioteca anteriores. Medir apertura en frío y reapertura con el diagnóstico local.
- [ ] Navegar por todas las pantallas, con resolución habitual y tamaño reducido; probar zoom.
- [ ] Generar recetas económicas, tradicionales, alimentos y ayuno: 3/4/5 tomas, 5/7 días, objetivos normales. Comprobar raciones y exclusiones.
- [ ] Keto 2225 kcal, 3/4/5 tomas sin suplementos, 5/7 días. Comprobar 35 g de hidratos disponibles y margen energético. El error Keto con suplemento sustitutivo está aplazado por decisión del usuario; anotar si aparece sin exigir resolverlo.
- [ ] Con un plan guardado, intentar un caso incompatible (por ejemplo 3000 kcal, 3 tomas, recetas). Confirmar que el mensaje es comprensible y los menús guardados siguen intactos. No retirar exclusiones médicas para forzar el resultado.
- [ ] Guardar, renombrar, duplicar, abrir, borrar únicamente una copia de prueba; cerrar y reabrir. Exportar e importar JSON de prueba.
- [ ] Comprobar marcas de la compra, impresión seleccionada y PDF de menú. Revisar la presentación y los encabezados/pies.
- [ ] En un perfil Windows de prueba con copia, simular biblioteca no válida y confirmar que no se sobrescribe y se ofrece reintentar. No dañar la biblioteca real.
- [ ] Instalar sobre 3.9.9, revisar datos y abrir sin Internet (WebView2 ya instalado). Probar instalación limpia y desinstalación en un equipo o perfil de prueba.
- [ ] Registrar errores y tiempos. Solo aprobar 4.0 tras superar las pruebas reales; Android después.
