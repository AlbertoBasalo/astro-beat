# Astro-beat — Registro de incidencias

> Sigue cada incidencia desde su detección hasta la comprobación de la solución.

| ID | Tipo | Estado | Hallazgo | Referencias | Resultado |
| --- | --- | --- | --- | --- | --- |
| I0001 | functional | open | El [selector de velocidad](src/session.ts) alterna entre 100 %, 90 % y 70 %. El [motor](src/player.ts) admite el 25 %, pero la interfaz impide seleccionarlo. | [F0002](docs/product/features/F0002.practica.feature), [F0003](docs/product/features/F0003.surface.feature), [S0003 R3](docs/programming/specs/S0003.surface.spec.md), [guía de prueba](docs/process/PRUEBA.txt) | Confirmado en el código. Pendiente decidir si se recupera el 25 % o se revisan el alcance, los escenarios y la guía. |
