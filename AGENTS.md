# Astro-beat — Instrucciones para agentes

## Contexto

1. Lee las [notas de sesión](docs/process/session.notes.txt). Anota el trabajo abierto en cuanto lo conozcas.
2. Ejecuta `git status --short`. Revisa el [Brief](docs/product/product.brief.md) y el [Blueprint](docs/programming/programming.blueprint.md).
3. Sigue el [Playbook](docs/process/process.playbook.md#cambios). Las [Features](docs/product/features/) definen el comportamiento observable.

## Límites

- Pide autorización antes de ampliar el alcance, publicar en remoto o modificar datos personales de la biblioteca.
- Conserva el [histórico](docs/history/pre-light/) sin cambios.
- Escribe en español técnico simple. Usa el [glosario](docs/product/glossary.md) y aplica el [sistema de diseño](docs/product/DESIGN.md) a la interfaz.

## Criterios de cierre

- Cumple la [verificación](docs/process/process.playbook.md#verificación-y-publicación). Si cambia el código, debe pasar `bun run verify`.
- Si cambia el comportamiento, actualiza los escenarios y el [historial de cambios](CHANGELOG.md).
- Deja en las notas solo el trabajo abierto.
- Informa de los cambios, las pruebas, los ID de los escenarios comprobados y las decisiones pendientes.
