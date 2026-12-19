# Astro-beat

> Astro-beat ayuda a principiantes a tocar melodías de archivos MIDI con una mano, siguiendo notas que caen en la pantalla de una Surface con Windows colocada en horizontal como atril.

## Descargas

[Descargar Astro-beat 0.1.0 beta 1 para Windows x64](https://github.com/AlbertoBasalo/astro-beat/releases/download/v0.1.0-beta.1/Astro-beat-0.1.0-beta.1-windows-x64.zip) · [Otras versiones](https://github.com/AlbertoBasalo/astro-beat/releases). Descarga el ZIP de Windows, extráelo y abre `astro-beat.exe`. Requiere WebView2. Consulta el [historial de cambios](CHANGELOG.md).

## Practicar una melodía

1. Pulsa un tema en **Mis temas** o usa **Abrir MIDI**. La práctica empieza en pausa. Elige en **Pista** una melodía sin notas solapadas.
2. Selecciona **Solo la elegida** y pulsa la velocidad hasta ver el 70 %. Pulsa **Reproducir** y toca cada tecla cuando la nota llegue al teclado de la pantalla.
3. Para repetir un pasaje, pausa y retrocede cinco segundos. Puedes cambiar de pista sin perder la posición. Reiniciar vuelve al principio en pausa.
4. Prueba **Todas las demás** para tocar con el acompañamiento. La guía sigue mostrando la pista elegida. Vuelve a **Mis temas** para cambiar de archivo.

## Temas MIDI

Guarda los ejemplos en `midi/` con el formato `tema.autor.mid`. Usa minúsculas sin tildes, números y guiones entre palabras. Mantén el mismo identificador para cada autor. Por ejemplo, `oxygen-iv.jmj-jarre.mid`. Anota la procedencia y las condiciones de distribución de cada arreglo antes de incluirlo en una descarga. La aplicación puede abrir archivos con otros nombres.

El ZIP incluye [Primer vuelo](midi/primer-vuelo.astro-beat.mid), una melodía original de 30 notas en una sola pista bajo la licencia MIT del proyecto. Los otros tres MIDI del repositorio se descargaron de [BitMidi](https://bitmidi.com/).

- [Modell](midi/modell.kraftwerk.mid) · Kraftwerk
- [Oxygen IV](midi/oxygen-iv.jmj-jarre.mid) · Jean-Michel Jarre
- [The Unknown Man](midi/the-unknown-man.vangelis.mid) · Vangelis

## Configuración portátil

Extrae el ZIP en una carpeta con permiso de escritura. Al abrir la aplicación se crean dos archivos junto a `astro-beat.exe`. Los cambios se guardan automáticamente. Para trasladar la biblioteca, copia la carpeta completa con los dos JSON y `midi/`.

- `config.json` guarda la velocidad para temas nuevos (100, 90 o 70), el sonido (`midi` o `piano`) y la escucha (`elegida`, `otras`, `todas` o `silencio`).
- `temas.json` guarda las preferencias de los temas abiertos con ruta relativa, fecha de último uso y, al elegir una pista, su número y velocidad. La velocidad del tema tiene prioridad sobre la general.

Al abrir un MIDI externo se copia en `midi/`. Si ya existe con otro contenido se añade un sufijo numérico. Mis temas muestra los MIDI de esa carpeta por último uso y los nuevos por orden alfabético. Al volver a la ventana se actualiza la lista. Si falta `temas.json`, se intenta importar el historial del WebView del equipo. Para empezar con un historial vacío, cierra la aplicación y guarda `[]` en ese archivo.

## Primeros pasos

Para desarrollar en Windows, instala [Bun](https://bun.com/docs/installation) y los [prerrequisitos de Tauri 2](https://v2.tauri.app/start/prerequisites/) (Rust con Cargo, Microsoft C++ Build Tools y WebView2).

1. Ejecuta `bun install --frozen-lockfile` para instalar las dependencias de `bun.lock`.
2. Ejecuta `bun start` para iniciar Vite y abrir Astro-beat en una ventana de Tauri. En desarrollo se copian los MIDI nuevos del proyecto junto al ejecutable de depuración sin sobrescribir los existentes.

## Comandos de desarrollo

| Comando | Resultado |
| --- | --- |
| `bun start` | Abre la aplicación de escritorio en desarrollo. |
| `bun run dev` | Inicia solo Vite para probar la interfaz en el navegador. |
| `bun run verify` | Ejecuta `bun check` y `bun test`. |
| `bun run build` | Comprueba los tipos y compila la interfaz en `dist/`. |
| `bun run build:desktop` | Genera `src-tauri/target/release/astro-beat.exe` sin instalador. |
| `bun run version 0.1.0` | Sincroniza las versiones del proyecto. |
| `bun run release` | Crea el [ZIP portátil verificado](docs/process/process.playbook.md#release-portátil-en-windows) con los temas seleccionados. |

## Documentos del proyecto

- [Brief](docs/product/product.brief.md) para el alcance del producto.
- [Roadmap](ROADMAP.md) para los hitos del MVP.
- [Diseño](docs/product/DESIGN.md) para la interfaz de práctica.
- [Cómo funciona Tauri](docs/programming/architecture.diagram.md) y qué necesita cada equipo.
- [Blueprint](docs/programming/programming.blueprint.md) para la arquitectura y las decisiones técnicas.
- [Playbook](docs/process/process.playbook.md) para el flujo de trabajo y la verificación.
- [AGENTS.md](AGENTS.md) para las instrucciones de los agentes.

La estructura sigue la [fundación de AIDDbook](https://aiddlabs.github.io/AIDDbook/), el [catálogo de AIDDbook](https://aiddlabs.github.io/AIDDbook/AIDD-Catalog.html) y las [plantillas v0.9.7](https://github.com/AIDDlabs/AIDDbook/tree/v0.9.7/examples/templates).

## Enlaces

[AIDDbook on GitHub](https://github.com/AIDDlabs/AIDDbook) · [AIDDlabs](https://github.com/AIDDlabs) · [AIDDbot](https://aiddbot.com)

[Alberto Basalo](https://albertobasalo.dev) · [X](https://x.com/albertobasalo) · [LinkedIn](https://www.linkedin.com/in/albertobasalo/) · [MIT license](LICENSE)

La licencia MIT cubre el código de Astro-beat. La [fuente Audiowide](src/audiowide-LICENSE.txt) y los archivos MIDI conservan sus propias condiciones de uso.
