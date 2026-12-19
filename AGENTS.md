# Astro-beat — Instrucciones para agentes

> Sigue estas instrucciones para modificar y verificar Astro-beat.

## Antes de empezar

- Lee las [notas de sesión](docs/process/session.notes.txt) y añade cada acción a NEXT en cuanto la conozcas. Sigue el [Playbook](docs/process/process.playbook.md#registros-de-sesión) para actualizar los demás apartados.
- Consulta el [alcance](docs/product/product.brief.md#alcance) en el Brief.
- Revisa la [arquitectura](docs/programming/programming.blueprint.md#arquitectura) en el Blueprint.
- Sigue la ruta que indique el usuario. Usa [Spec-first](docs/process/process.playbook.md#rutas-de-cambio) por defecto y mantén los archivos `.feature` al día. Para cambios pequeños o arreglos por vibe coding, usa Spec-less y registra los avances en las notas de sesión y en el log diario.

## Reglas del proyecto

- Redacta la documentación fundacional en español.
- Usa Tauri 2 con Vite y TypeScript sin framework de UI. Mantén la lógica del MVP en TypeScript, sin código Rust propio.
- Para cambios de interfaz, sigue el [sistema de diseño](docs/product/DESIGN.md).
- Usa las herramientas nativas de Bun para la comprobación de tipos y las pruebas siempre que cubran el caso.
- Antes de añadir un documento, consulta el [catálogo de AIDDbook](https://aiddlabs.github.io/AIDDbook/AIDD-Catalog.html) y las [plantillas](https://github.com/AIDDlabs/AIDDbook/tree/v0.9.5/examples/templates). Crea solo lo necesario y enlázalo desde el documento fundacional correspondiente.

## Verificación

Sigue la [verificación del Playbook](docs/process/process.playbook.md#verificación-y-publicación). Comunica qué comprobaste y qué quedó pendiente de validar.
