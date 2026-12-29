# Continuidad de Dieta Fácil Windows 4.0.3

## Objetivo y decisiones
- Programa de alimentación cotidiana sencillo, económico, natural y práctico. No pretende ser nutrición clínica ni una certificación de ausencia de alérgenos. Los cálculos son estimados; se mantiene el margen energético diario del ±5 % del motor.
- 4.0.0: consolidación y protección de datos; 4.0.1: corrección de etiquetas Keto (sardinas), presentación de menús antiguos y revisión general de navegación; 4.0.2: diseño de transiciones, fondo y modernización, comprobados por el usuario en Windows.
- 4.0.3: consolidación de compilación, instalador y revisión técnica; candidato a cierre Windows hasta validar la nueva compilación. No cambiar diseño, motor ni catálogo.
- El usuario acepta aplazar el error en Keto con suplemento dentro de la dieta (sustitutivo); no se considera resuelto. Evitar retirar exclusiones necesarias por salud o relajar el límite de hidratos automáticamente.

## Arquitectura y continuidad
- WinForms, WebView2, .NET 10 autónomo win-x64, Inno Setup. Compilar con 01_CREAR_INSTALADOR_WINDOWS.cmd; 02_SOLO_CREAR_INSTALADOR_WINDOWS.cmd reutiliza una publicación comprobada.
- Conservar el AppId, origen https://dietafacil.local y rutas del usuario de MainWindow.cs. El perfil WebView2 está en %LOCALAPPDATA%\DietaFacil\Windows\V3\WebView2. No borrar datos al instalar ni al cambiar versión.
- El motor activo es Content/motor_29.js, junto con motor_29_catalogos.js, catalogo_maestro_38.js y módulos de integración. SQLite maestro no se consulta directamente por el motor. Los catálogos, motor, hojas de estilo e imágenes son idénticos a 4.0.2.
- La referencia WPF del paquete Microsoft.Web.WebView2 se excluye al resolver ensamblados WinForms; verificar que desaparezca MSB3277 en Windows, no se oculta la advertencia. La versión del paquete se mantiene en 1.0.2903.40. El instalador conserva todas las bibliotecas de ejecución; excluye PDB propio y XML de documentación de WebView2, no de la publicación de diagnóstico.
- Mantener todos los archivos originales, informes y pruebas en el fuente. Los manifiestos general y de Content se regeneran separadamente según las exclusiones reales de .csproj. No copiar archivos históricos a la distribución.

## Próximo paso
- Validar compilación 4.0.3, ejecutar SALIDA_PUBLICACION, comprobar aspecto y navegación, generar un menú, recuperar uno antiguo, confirmar instalador. Guardar instalador y proyecto fuente con sus hashes. Si falla, volver a la 4.0.2 aprobada y conservar biblioteca.
- Tras aprobación, iniciar Android desde su proyecto fuente original y su clave de firma existente; trasladar motor, catálogos y cambios compatibles por separado, sin copiar la capa WinForms ni cambiar la identidad de la aplicación Android. No declarar Android actualizado antes de probarlo.
- Los resultados y limitaciones de las pruebas de esta entrega están en INFORME.md y los registros de MEJORA_403. No se ha ejecutado Windows nativo en este entorno.
