# Corrección 3.8.3

Se compararon los HTML y JS de SALIDA_PUBLICACION.zip con el código fuente 3.8.2, sin diferencias en los archivos comparados.

- Restauración de configuración en el mismo documento mediante DF3_CONFIG; evita el patrón de recarga por discrepancias de serialización.
- Normalización de días y tomas; eliminada una opción de duración errónea (4 tomas).
- Suplementos contabilizados una vez, sin sustituir comidas alimentarias. Dentro: descuento del presupuesto; fuera: suma al objetivo.
- Ajuste del filtro de alternativas al total diario con suplementos fuera del objetivo.
- Diagnóstico de ProcessFailed de WebView2 en el registro local.
- SQLite y catálogo sin cambios.

Pruebas y resultados en DietaFacil.Windows/Content/pruebas. La causa del cierre nativo no ha sido confirmada: el entorno no dispone de Windows/.NET y Chromium ha bloqueado la navegación de prueba.
