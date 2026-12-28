# Astro-beat — Reglas de documentos

> La documentación parte de [AGENTS.md](../../AGENTS.md) y cambia con el proyecto. Aplica estas reglas a los documentos que edites.

## Estructura

- [AGENTS.md](../../AGENTS.md) es la raíz para agentes. Mantén la introducción, Límites, Producto, Programación y Proceso.
- El [README](../../README.md) es la raíz para las personas. En Uso, explica cada tarea sin repetir las reglas de las Features.
- Añade apartados propios solo dentro de Producto, Programación o Proceso.

| Sección | Archivo al separarla |
| --- | --- |
| Producto | [Brief](../product/product.brief.md) |
| Programación | [Blueprint](../programming/programming.blueprint.md) |
| Proceso | [Playbook](process.playbook.md) |
| Uso del README | [MANUAL.md](../../MANUAL.md) |
| Apartado de estos documentos | `{sección}.md` en la misma carpeta. Para el manual, en `docs/manual/` |

## Cuándo separar o reunir contenido

- Cuenta las líneas de texto de cada sección, incluidas las listas, las tablas y todas sus subsecciones.
- Excluye líneas vacías, títulos, comentarios, bloques de código y diagramas.
- Si hay más de 10 líneas, mueve la sección a su archivo. Deja una línea de resumen y otra con el enlace.
- En el nuevo archivo, convierte las subsecciones en secciones con el mismo límite. Si el tema es indivisible, mantenlo en una sola sección.
- Si un archivo tiene menos de 5 líneas de texto y un solo documento padre, propón incorporarlo al padre.
- Entre 5 y 10 líneas, mantén el contenido donde está.
- El padre contiene el resumen. Los demás enlaces son referencias.
- Corrige los enlaces y separa los traslados de las reescrituras en commits distintos.

## Límites

- Cada archivo admite hasta 100 líneas físicas, incluidos los ejemplos, los diagramas, las Features y las Specs activas.
- Si una Spec no cabe, divide el cambio.
- Si una Feature no cabe, divide la función. Asigna el siguiente ID F libre a la nueva Feature y traslada los escenarios con sus ID SC.
- El [historial de cambios](../../CHANGELOG.md) y los documentos archivados no tienen límite de líneas.
- En las [Specs archivadas](../programming/specs/archive/) corrige solo enlaces rotos. Mantén intacto el [histórico protegido](../history/).
- Límites permanece en [AGENTS.md](../../AGENTS.md#límites) y admite hasta 10 líneas de texto.
- Board, Roadmap, Findings, Changelog, Features y Specs tienen archivo propio y sus secciones pueden superar 10 líneas.
- El Board admite hasta 10 elementos por sección.

## Escritura

- Empieza con un párrafo de hasta tres frases. Continúa con listas.
- Reserva las casillas para tareas que una persona o un agente pueda completar.
- Usa tablas o código cuando aclaren la información.
- Escribe una idea por línea.
- Enlaza los archivos que existan en el proyecto. Si faltan, escribe su ruta como código.
- Usa español técnico simple y aplica los principios de ASD-STE100.

## Dónde registrar cada dato

Si incumplir una regla dentro de seis meses seguirá siendo un fallo, registra la regla una sola vez en su lugar permanente.
Para una regla temporal, usa EARS en la Spec del cambio.

| Dato | Lugar | Sintaxis recomendada |
| --- | --- | --- |
| Para quién y para qué | Descripción de la [Feature](../product/features/) | Historia de usuario |
| Regla de negocio | Regla de la Feature | RuleSpeak |
| Caso concreto | Escenario de la Feature | Dado, Cuando, Entonces |
| Restricción del sistema | [Restricciones](../programming/constraints.md) del Blueprint | EARS y comprobación |
| Elección entre alternativas | [ADR](../programming/ADR.md) | Contexto, decisión y consecuencia |
