# Astro-beat — Registro de incidencias

> Recoge solo las incidencias abiertas de Astro-beat.

Siguiente ID: I0003

## Índice

| ID | Detección local | Tipo | Hallazgo |
| --- | --- | --- | --- |
| [I0002](#i0002) | 2026-12-19 19:53 | implementation | La actualización falla al heredar la ruta de módulos de PowerShell 7 |

## I0002

En Windows, S0014 falla al preparar la descarga desde una beta 2 iniciada con la ruta de módulos de PowerShell 7. El proceso de Windows PowerShell no encuentra `Get-FileHash`. Debe verificar la suma con independencia de la terminal de origen. Abrir la aplicación desde el Explorador evita heredar esa ruta de la terminal.
