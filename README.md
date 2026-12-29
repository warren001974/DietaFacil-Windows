# Dieta Fácil Windows

Versión de referencia: **4.0.3**. Herramienta de planificación de alimentación cotidiana, basada en recetas, alimentos y cantidades prácticas.

## Funciones

- Estimación de calorías y objetivos diarios para adultos.
- Planificación semanal por recetas o alimentos, ayuno y Keto.
- Configuración de suplementos y exclusiones.
- Biblioteca de menús, lista de compra e impresión.
- Funcionamiento local del motor nutricional.

## Compilación

Requisitos: Windows x64, SDK .NET 10 e Inno Setup para crear el instalador.

1. Ejecuta `01_CREAR_INSTALADOR_WINDOWS.cmd`.
2. Prueba `SALIDA_PUBLICACION/DietaFacil.exe`.
3. El instalador se genera en `INSTALADORES/`.

El bootstrapper de WebView2 se ha retirado de esta copia; el script existente intenta obtenerlo desde Microsoft si falta. Consulta `00_LEEME_PRIMERO.txt`. Para revisar la entrega sin compilar, ejecuta `python Herramientas/Verificar-Entrega-403.py`.

## Código y datos

El código web y los catálogos se encuentran en `DietaFacil.Windows/Content/` y `DietaFacil.sqlite`. No se han alterado los cálculos, las pantallas ni los datos nutricionales para preparar esta copia.

## Limitaciones

Valores estimados y orientativos: no sustituye la atención de profesionales sanitarios ni garantiza ausencia de alérgenos. Se mantienen los bloqueos conocidos en algunas configuraciones de Keto con suplementos sustitutivos. En Android quedan pendientes la validación real de PDF y del botón Atrás y el mecanismo de compartir directo.

## Colaboración y licencias

## Colaboración y licencias

El código fuente propio de Dieta Fácil se distribuye bajo la licencia MIT.

Cualquier desarrollador puede descargarlo, utilizarlo, modificarlo, mejorarlo y redistribuirlo respetando dicha licencia.

Las contribuciones y propuestas de mejora son bienvenidas mediante Issues y Pull Requests.

Los recursos gráficos, datos nutricionales y componentes de terceros están sujetos a sus respectivas licencias y derechos de autor. Sus condiciones de redistribución están pendientes de verificar.

Consulta los archivos LICENSE, CONTRIBUTING.md y CHANGELOG.md para más información.
