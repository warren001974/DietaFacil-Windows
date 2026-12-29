# Dieta Fácil Windows

Versión de referencia: **4.0.3**. Herramienta de planificación de alimentación cotidiana, basada en recetas, alimentos y cantidades prácticas.

> **Copia local de preparación. No publicar ni redistribuir todavía.** Está pendiente el inventario de derechos de imágenes, catálogos y otros contenidos. La intención es ofrecer el código propio bajo MIT una vez confirmado su alcance; esta copia no concede licencias nuevas.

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

Consulta `CONTRIBUTING.md`, `CHANGELOG.md` y `docs/PUBLICACION_PENDIENTE.md`. No se aporta una licencia global ni se autoriza el uso de recursos de terceros sin comprobar las condiciones aplicables.
