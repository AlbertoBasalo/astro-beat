# Astro-beat — Instrucciones para agentes

> Astro-beat debe ayudar a una persona principiante a seguir una melodía con una mano en un teclado físico. Lee primero el [Board](BOARD.md).

## Límites

- Pide autorización antes de ampliar el alcance, publicar en remoto o modificar datos personales de la biblioteca.
- Conserva el [histórico](docs/history/) sin cambios.
- Escribe en español técnico simple. Usa el [glosario](docs/product/glossary.md) y aplica el [sistema de diseño](docs/product/DESIGN.md) a la interfaz.
- Alberto fija el objetivo, las prioridades y los límites. Decide cómo trabajar y aporta pruebas.
- Solo Alberto puede aprobar una Spec en `draft`. Espera su aprobación antes de programarla.

## Producto

La guía muestra a principiantes qué teclas pulsar y cuándo, sin conectar el teclado al equipo.
Revisa el [Brief](docs/product/product.brief.md) para conocer el alcance y las Features que definen el comportamiento observable.

## Programación

TypeScript coordina la guía y el audio. Tauri conecta la aplicación con Windows.
Revisa el [Blueprint](docs/programming/programming.blueprint.md) para conocer los componentes y sus restricciones.

## Proceso

- Compara el Board con `git status --short` y sigue el [Playbook](docs/process/process.playbook.md#board).
- Aplica las [reglas de documentos](docs/process/documents.md) al escribir o editar documentación.
- Consulta `FINDINGS.md` si existe.

### Criterios de cierre

- Cumple la [verificación](docs/process/process.playbook.md#verificar). Si cambia el código, debe pasar `bun run verify`.
- Si cambia el comportamiento, actualiza los escenarios y el [historial de cambios](CHANGELOG.md).
- Deja en `BOARD.md` el último resultado y el trabajo abierto. Registra los fallos pendientes en `FINDINGS.md` solo si los hay.
- Informa de los cambios, las pruebas, los ID de los escenarios comprobados, las comprobaciones omitidas y las decisiones pendientes.
