# Astro-beat — Registro de incidencias

> Recoge solo las incidencias abiertas de Astro-beat.

Siguiente ID: I0002

## Índice

| ID | Detección local | Tipo | Hallazgo |
| --- | --- | --- | --- |
| I0001 | 2026-12-19 09:51 | functional | [El selector omite la velocidad mínima](#i0001-el-selector-omite-la-velocidad-mínima) |

## I0001 El selector omite la velocidad mínima

- Detección local: 2026-12-19 09:51
- Tipo: functional
- Referencias: [F0002](docs/product/features/F0002.practica.feature), [F0003](docs/product/features/F0003.surface.feature), [S0003 R3](docs/programming/specs/S0003.surface.spec.md), [guía de prueba](docs/process/PRUEBA.txt).

### Hallazgo

El selector alterna entre 100 %, 90 % y 70 %. Esto bloquea la prueba al 25 % en Surface.

### Comportamiento esperado

El [alcance](docs/product/product.brief.md#alcance) exige poder practicar al 25 % del tempo original.

### Causa

El [motor](src/player.ts) admite el 25 %, pero el [selector](src/session.ts) omite ese valor. Queda por decidir si se recupera la opción o se revisan el alcance, los escenarios y la guía.
