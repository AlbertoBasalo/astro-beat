# Astro-beat — Instrucciones para agentes

> Usa los documentos fundacionales para planificar, realizar y verificar cada cambio.

## Inicio

1. Lee las [notas de sesión](docs/process/session.notes.txt). Añade cada acción a NEXT en cuanto la conozcas.
2. Ejecuta `git status --short`. Revisa el [alcance](docs/product/product.brief.md#alcance) y la [arquitectura](docs/programming/programming.blueprint.md#arquitectura).
3. Sigue la [ruta de cambio](docs/process/process.playbook.md#rutas-de-cambio) que indique el usuario. Por defecto, usa Spec-first. Para cambios pequeños o arreglos por vibe coding, usa Spec-less.

## Durante el cambio

- Redacta los documentos fundacionales en español técnico simple. Usa los términos del [glosario](docs/product/glossary.md).
- Sigue el [sistema de diseño](docs/product/DESIGN.md) para los cambios de interfaz.
- Define el comportamiento observable en escenarios `.feature`. Reserva EARS para restricciones de calidad. Sigue la [trazabilidad del Playbook](docs/process/process.playbook.md#trazabilidad-y-cierre).

## Cierre

Sigue la [verificación del Playbook](docs/process/process.playbook.md#verificación-y-publicación). Actualiza los [registros de sesión](docs/process/process.playbook.md#registros-de-sesión).
Comunica qué comprobaste y qué queda pendiente.
