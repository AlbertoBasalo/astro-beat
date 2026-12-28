# Astro-beat

> Practica melodías MIDI en tu teclado físico siguiendo las notas que caen en pantalla. No necesitas conectar el teclado al ordenador.

[![Versión](https://img.shields.io/github/v/tag/AlbertoBasalo/astro-beat?color=2563EB&sort=semver&include_prereleases)](CHANGELOG.md) [![Licencia](https://img.shields.io/github/license/AlbertoBasalo/astro-beat?color=047E58)](LICENSE)

**[Descargar Astro-beat para Windows x64 · 0.2.0 estable](https://github.com/AlbertoBasalo/astro-beat/releases/download/v0.2.0/Astro-beat-0.2.0-windows-x64-Setup.exe)** · [ZIP portátil](https://github.com/AlbertoBasalo/astro-beat/releases/download/v0.2.0/Astro-beat-0.2.0-windows-x64.zip)

Abre **Ajustes → Repertorio** para crear o elegir una carpeta y revisar la importación desde 0.1.0.

El instalador aún no está firmado y Windows puede mostrar un aviso de editor desconocido. Si ya tienes Astro-beat, abre **Mi repertorio → Buscar actualizaciones**.

## Cómo practicar

1. Instala Astro-beat y abre el canon de Pachelbel en **Mis temas** o importa un archivo con **Abrir MIDI**.
2. Elige una pista, empieza al **70 %** y pulsa **Reproducir**.
3. Para preparar el acompañamiento, vuelve a **Mis temas → Pistas**. Toca la línea de tiempo para escuchar un pasaje, pulsa el porcentaje para cambiar el volumen (0 % silencia la pista) y activa **En práctica** en las pistas que quieras tocar. Pulsa **Guardar mezcla**.

## Desarrollo

Instala [Bun](https://bun.com/docs/installation) 1.5.0 y ejecuta estos comandos desde la raíz del proyecto.

```sh
bun install --frozen-lockfile
bun run dev
```

Abre [localhost:1420](http://127.0.0.1:1420/). Si Vite ya está en marcha, abre esa dirección directamente.

### Comandos del proyecto

- **Escritorio** · Instala los [prerrequisitos de Tauri 2](https://v2.tauri.app/start/prerequisites/) y ejecuta `bun start`.
- **Formato** · `bun run format` aplica el formato a la interfaz, los scripts TypeScript, las pruebas y la configuración.
- **Análisis de la interfaz** · `bun lint --max-warnings=0 src` comprueba solo el código de `src/`.
- **Comprobaciones** · `bun run check` revisa formato, análisis estático y tipos en paralelo sin modificar archivos.
- **Verificación completa** · `bun run verify` ejecuta las comprobaciones y después las pruebas.
- **Instalador y ZIP** · `bun run release` en Windows x64. Consulta el [proceso de publicación](docs/process/process.playbook.md#release-portátil-en-windows).

Al arrancar aparece **Mis temas**. Abre Canon 3 para comprobar la guía visual.

## Dónde está el código

[main.ts](src/main.ts) inicia la interfaz. Busca cada funcionalidad en [features](src/features/), los flujos que combinan varias en [app](src/app/) y el código reutilizable en [shared](src/shared/). El [puente de Windows](src-tauri/src/) está escrito en Rust.

Consulta el [mapa de módulos](docs/programming/organizacion-src.md) y el [recorrido de un tema](docs/programming/architecture.diagram.md#cómo-se-abre-un-tema).

## Documentación del proyecto

El proyecto sigue [AIDD](https://aiddlabs.github.io/AIDDbook/). Para localizar una función, consulta el [índice de escenarios, código y pruebas](docs/product/features/README.md).

- [Reglas de documentos](docs/process/documents.md) para organizar el contenido.
- [Brief](docs/product/product.brief.md) para el alcance y los escenarios.
- [Blueprint](docs/programming/programming.blueprint.md) para la arquitectura y las restricciones.
- [Playbook](docs/process/process.playbook.md) para cambios y publicaciones.
- [AGENTS.md](AGENTS.md) como punto de entrada a [Producto](AGENTS.md#producto), [Programación](AGENTS.md#programación) y [Proceso](AGENTS.md#proceso).
- [Board](BOARD.md) para retomar el trabajo.
- [Documentación anterior a Light](docs/history/README.md) para consultar el histórico.

### Recursos y licencias

[Historial](CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Repertorio MIDI](repertorio.json)

[Alberto Basalo](https://albertobasalo.dev) · [Licencia MIT](LICENSE) para el código. [Audiowide e Inter](src/audiowide-LICENSE.txt) y los MIDI de terceros conservan sus propias licencias.
