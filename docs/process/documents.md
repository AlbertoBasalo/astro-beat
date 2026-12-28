# Astro-beat — Reglas de documentos

> La documentación parte de [AGENTS.md](../../AGENTS.md) y cambia con el proyecto. Aplica estas reglas a los documentos que edites.

## Estructura

- Mantén en AGENTS.md una introducción, Límites, Producto, Programación y Proceso.
- Conserva el [README](../../README.md) aparte para quienes usan o desarrollan Astro-beat.
- Añade apartados propios solo dentro de Producto, Programación o Proceso.

| Sección | Archivo al separarla |
| --- | --- |
| Producto | [Brief](../product/product.brief.md) |
| Programación | [Blueprint](../programming/programming.blueprint.md) |
| Proceso | [Playbook](process.playbook.md) |
| Apartado de estos documentos | `{sección}.md` en la misma carpeta |

## Cuándo separar o reunir contenido

- Cuenta las líneas de texto de cada sección hasta el siguiente encabezado. Incluye las tablas.
- Excluye líneas vacías, títulos, comentarios, bloques de código y diagramas.
- Si hay más de 10 líneas, mueve la sección a su archivo. Deja una línea de resumen y otra con el enlace.
- Si un archivo tiene menos de 5 líneas de texto y un solo documento padre, propón incorporarlo al padre.
- Entre 5 y 10 líneas, mantén el contenido donde está.
- El padre contiene el resumen. Los demás enlaces son referencias.
- Corrige los enlaces y separa los traslados de las reescrituras en commits distintos.

## Límites

- Cada archivo admite hasta 100 líneas físicas, incluidos los ejemplos, los diagramas, las Features y las Specs activas.
- Si una Spec no cabe, divide el cambio. Si una Feature no cabe, divide la función y conserva los ID de los escenarios.
- El historial de cambios, `docs/history/` y las Specs archivadas quedan exentos del máximo de 100 líneas.
- Límites permanece en AGENTS.md y admite hasta 10 líneas de texto.
- Board, Roadmap, Findings, Changelog, Features y Specs tienen archivo propio y sus secciones pueden superar 10 líneas.
- El Board admite hasta 10 elementos por sección.

## Escritura

- Empieza con un párrafo de hasta tres frases. Continúa con listas.
- Reserva las casillas para tareas que una persona o un agente pueda completar.
- Usa tablas o código cuando aclaren la información.
- Escribe una idea por línea.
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
