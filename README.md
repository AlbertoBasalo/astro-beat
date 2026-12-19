# Astro-beat

> Practica melodías con una mano en tu teclado. Sigue las notas que caen en la pantalla y toca cada tecla cuando la nota llegue a ella.

[![Versión publicada](https://img.shields.io/github/v/release/AlbertoBasalo/astro-beat?include_prereleases&sort=semver&label=versi%C3%B3n)](https://github.com/AlbertoBasalo/astro-beat/releases)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-green)](LICENSE)
[![Windows x64](https://img.shields.io/badge/Windows-x64-60A5FA)](#toca-tu-primera-melodía)

## [Descargar Astro-beat 0.1.0-beta.3 para Windows x64 (ZIP)](https://github.com/AlbertoBasalo/astro-beat/releases/download/v0.1.0-beta.3/Astro-beat-0.1.0-beta.3-windows-x64.zip)

[Novedades e instrucciones de instalación](https://github.com/AlbertoBasalo/astro-beat/releases/tag/v0.1.0-beta.3) · [Historial de cambios](CHANGELOG.md)

Si tienes la beta 2, guarda una copia de la carpeta con la aplicación cerrada. Abre `astro-beat.exe` desde el Explorador de Windows y pulsa **Mis temas → Buscar actualizaciones → Actualizar y reiniciar**.

Si vienes de la beta 1, cierra Astro-beat y extrae el ZIP en una carpeta nueva. Copia tus MIDI a la nueva carpeta `midi/` y los archivos `config.json` y `temas.json` junto al nuevo ejecutable. Conserva la carpeta anterior como respaldo.

## Toca tu primera melodía

1. Extrae el ZIP en una carpeta donde puedas guardar archivos y abre `astro-beat.exe`. Requiere WebView2.
2. En **Mis temas**, elige **Primer vuelo**. Coloca la mano sobre las cinco teclas blancas de do a sol, desde el do central.
3. Ajusta la velocidad al **70 %** y pulsa **Reproducir**. Para repetir un pasaje, pausa y retrocede cinco segundos.

## Temas MIDI

El ZIP incluye solo **Primer vuelo**. Estos temas opcionales se descargaron de [BitMidi](https://bitmidi.com/) y se renombraron para Astro-beat.

| Descargar MIDI | Artista |
| --- | --- |
| [Oxygen IV](https://github.com/AlbertoBasalo/astro-beat/raw/refs/heads/main/midi/oxygen-iv.jmj-jarre.mid) | Jean-Michel Jarre |
| [Modell](https://github.com/AlbertoBasalo/astro-beat/raw/refs/heads/main/midi/modell.kraftwerk.mid) | Kraftwerk |
| [The Unknown Man](https://github.com/AlbertoBasalo/astro-beat/raw/refs/heads/main/midi/the-unknown-man.vangelis.mid) | Vangelis |

Pulsa **Abrir MIDI** y elige un archivo `.mid` de **Descargas**. Si hay varias pistas, elige una melodía sin notas solapadas. Para practicar con el acompañamiento, selecciona **Todas las demás**.

## Configuración portátil

Astro-beat guarda tus canciones en `midi/` y recuerda la pista y la velocidad de cada tema. Para llevarte la biblioteca y los ajustes a otro equipo, copia la carpeta completa.

## Desarrollo

En la versión de desarrollo, **Buscar actualizaciones** consulta GitHub al pulsarlo. El navegador permite consultar versiones. El ejecutable portátil de Windows x64 permite instalarlas tras confirmar. La edición personal comprueba la suma SHA-256 publicada junto al ZIP. Esta comprobación detecta daños, pero no identifica al editor. La primera instalación del actualizador requiere sustituir manualmente la versión anterior.

Para desarrollar en Windows, instala [Bun](https://bun.com/docs/installation) y los [prerrequisitos de Tauri 2](https://v2.tauri.app/start/prerequisites/). Ejecuta `bun install --frozen-lockfile`, luego `bun start`. Comprueba los tipos y las pruebas con `bun run verify`.

[Producto](docs/product/product.brief.md) · [Roadmap](ROADMAP.md) · [Diseño](docs/product/DESIGN.md) · [Arquitectura](docs/programming/programming.blueprint.md) · [Desarrollo y publicación](docs/process/process.playbook.md)

[Alberto Basalo](https://albertobasalo.dev) · [Licencia MIT](LICENSE) para el código y [Primer vuelo](midi/primer-vuelo.astro-beat.mid). [Audiowide](src/audiowide-LICENSE.txt) y los MIDI de terceros conservan sus propias condiciones de uso.
