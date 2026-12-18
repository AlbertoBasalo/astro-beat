# Astro-beat — Instrucciones para agentes

## Antes de empezar

- Consulta el [alcance](docs/product/product.brief.md#alcance) en el Brief.
- Revisa la [arquitectura](docs/programming/programming.blueprint.md#arquitectura) en el Blueprint.
- Usa [Spec-first](docs/process/process.playbook.md#rutas-de-cambio) por defecto y mantén los archivos `.feature` al día. Para cambios pequeños o arreglos por vibe coding, usa Spec-less y registra los avances en las notas de sesión y en el log diario.

## Reglas del proyecto

- Redacta la documentación fundacional en español.
- Usa Tauri 2 con Vite y TypeScript sin framework de UI. Mantén la lógica del MVP en TypeScript, sin código Rust propio.
- Para cambios de interfaz, sigue el [sistema de diseño](docs/product/DESIGN.md).
- Usa las herramientas nativas de Bun para la comprobación de tipos y las pruebas siempre que cubran el caso.

## Verificación

Sigue la [verificación del Playbook](docs/process/process.playbook.md#verificación-y-publicación). Comunica qué comprobaste y qué quedó pendiente de validar.
