# Dieta Fácil 4.0.0 — primera candidata de consolidación (21/12/2026)

Base: ZIP compilado `DIETA_FACIL_WINDOWS_3_9_9(1).zip` + `PARCHE_KETO_3_TOMAS_DIETA_FACIL_3_9_9.zip` (acumulativo). Antes de editar se verificó el manifiesto de 362 entradas. Originales intactos; se han excluido los binarios de compilación antiguos del proyecto de entrega.

## Cambios
- El controlador no descarta el plan activo antes de completar una nueva generación; si cambian los datos, el plan anterior queda conservado pero marcado como no válido para el nuevo objetivo.
- Mensajes de generación más breves, alternativas de tomas y recordatorio de no retirar restricciones médicas. Sin cambios automáticos del objetivo, exclusiones o suplementos. Se registran marcas de inicio, éxito y fallo de generación en el diagnóstico local existente, sin añadir datos de perfil.
- El arranque espera la lectura nativa. Ante error o demora de 8 segundos, se ofrece reintentar y localizar los archivos de biblioteca. Se evita escribir antes de una lectura correcta; el host nativo también comprueba esa condición. No se efectúa restauración automática ni se modifica el formato de biblioteca. Se conserva el reemplazo atómico existente y la copia anterior.
- Se exige catálogo maestro en el arranque. La barra de estado indica carga, error y biblioteca disponible en lugar de anunciar éxito antes de cargar.
- Publicación excluye pruebas, cuatro informes históricos, instrucciones históricas y motor de respaldo. Se mantienen en el proyecto fuente. El manifiesto de Content cubre los recursos de ejecución; el general cubre el proyecto. Ambos scripts verifican hashes de origen/publicación antes de Inno Setup. No se eliminan DLL, PDB, XML ni idiomas todavía. No se ha resuelto MSB3277 ni se ha medido el tamaño final instalado. En una actualización pueden quedar archivos históricos de la instalación anterior.
- Versión nativa, manifiesto, proyecto, scripts e instalador identificados como 4.0.0. Se conservan AppId, origen virtual y directorios de almacenamiento V3, sin migración forzada de datos.

## Pruebas nuevas
Node.js con simulación DOM y pruebas del motor: 3/3 estabilidad, 5/5 recuperación de biblioteca, 27/27 Keto tres tomas (máximo 25,6 g HC; desviación 3,1281%). Motor maestro 31/31; energía 9/9; arranque 9/9; navegación 13/13; integridad/importación 20/20; suplementos 17/17; compra 19/19 y vista 5/5; PDF HTML 5/5. Registros y códigos de salida adjuntos. La prueba PRUEBAS_WINDOWS_33 falla en la generación simulada tanto en la 3.9.9 parcheada como en 4.0.0. No se considera superada.

Motor 29, ambos catálogos, módulo de integridad y SQLite idénticos al estado recuperado. SQLite integrity_check correcto y foreign_key_check sin filas. No se han alterado datos nutricionales, ni vuelto a ejecutar la matriz 144 completa. La incidencia Keto con suplemento sustitutivo sigue aplazada, no diagnosticada ni resuelta.

## Limitaciones
Sin SDK .NET ni PowerShell ni entorno Windows en esta sesión. El código C#, las reglas MSBuild y los scripts se han revisado estáticamente, no compilado ni ejecutado. Las pruebas DOM no prueban el host nativo, permisos, escritura física, impresión real, instalación, tiempos reales o actualización desde la 3.9.9. La candidata requiere las pruebas reales de PRUEBAS_WINDOWS_400.md. No se han introducido nuevas funciones nutricionales ni se ha declarado certificación clínica. Conservar la 3.9.9 parcheada como respaldo de referencia hasta aprobar 4.0.
