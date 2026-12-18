# Astro-beat

> Astro-beat ayuda a principiantes a tocar melodías de archivos MIDI con una mano, siguiendo notas que caen en la pantalla de una Surface con Windows colocada en horizontal como atril.

## Primeros pasos

Abre un MIDI, elige una pista compatible y pulsa Practicar. Para ejecutarla en Windows, instala [Bun](https://bun.com/docs/installation) y los [prerrequisitos de Tauri 2](https://v2.tauri.app/start/prerequisites/) (Rust con Cargo, Microsoft C++ Build Tools y WebView2).

1. Ejecuta `bun install --frozen-lockfile` para instalar las dependencias de `bun.lock`.
2. Ejecuta `bun run tauri dev` para abrir la ventana de Astro-beat.
3. Ejecuta `bun check` y `bun test` para comprobar los tipos y correr las pruebas.
4. Ejecuta `bun run release` para crear el [ZIP portátil verificado](docs/process/process.playbook.md#release-portátil-en-windows) con los ejemplos MIDI.

## Documentos del proyecto

- [Brief](docs/product/product.brief.md) para el alcance del producto.
- [Roadmap](ROADMAP.md) para los hitos del MVP.
- [Diseño](docs/product/DESIGN.md) para la interfaz de práctica.
- [Cómo funciona Tauri](docs/programming/architecture.diagram.md) y qué necesita cada equipo.
- [Blueprint](docs/programming/programming.blueprint.md) para la arquitectura y las decisiones técnicas.
- [Playbook](docs/process/process.playbook.md) para el flujo de trabajo y la verificación.
- [AGENTS.md](AGENTS.md) para las instrucciones de los agentes.

La estructura sigue la [fundación de AIDDbook](https://aiddlabs.github.io/AIDDbook/) y sus [plantillas de proyecto](https://github.com/AIDDlabs/AIDDbook/tree/main/examples/templates).
