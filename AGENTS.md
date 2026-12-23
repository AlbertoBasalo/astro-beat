# Astro-beat — Instrucciones para agentes

> Astro-beat debe ayudar a una persona principiante a seguir una melodía con una mano en un teclado físico.

## Contexto

1. Lee el [estado de la sesión](SESSION.txt). Actualízalo en cuanto cambie.
2. Ejecuta `git status --short`. Revisa el [Brief](docs/product/product.brief.md) y el [Blueprint](docs/programming/programming.blueprint.md).
3. Sigue el [Playbook](docs/process/process.playbook.md#sesión). Las [Features](docs/product/features/) definen el comportamiento observable.

## Límites

- Pide autorización antes de ampliar el alcance, publicar en remoto o modificar datos personales de la biblioteca.
- Conserva el [histórico](docs/history/pre-light/) sin cambios.
- Escribe en español técnico simple. Usa el [glosario](docs/product/glossary.md) y aplica el [sistema de diseño](docs/product/DESIGN.md) a la interfaz.

## Criterios de cierre

- Cumple la [verificación](docs/process/process.playbook.md#verificar). Si cambia el código, debe pasar `bun run verify`.
- Si cambia el comportamiento, actualiza los escenarios y el [historial de cambios](CHANGELOG.md).
- Deja en `SESSION.txt` el último resultado y el trabajo abierto. Registra los fallos pendientes en `FINDINGS.md` solo si los hay.
- Informa de los cambios, las pruebas, los ID de los escenarios comprobados, las comprobaciones omitidas y las decisiones pendientes.
