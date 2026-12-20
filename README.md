# Astro-beat

> Practica melodías con una mano en tu teclado físico. Las notas caen hacia un teclado en pantalla y te indican qué tecla pulsar y cuándo.

[![Versión publicada](https://img.shields.io/github/v/release/AlbertoBasalo/astro-beat?include_prereleases&sort=semver&label=versi%C3%B3n)](https://github.com/AlbertoBasalo/astro-beat/releases)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-green)](LICENSE)
[![Windows x64](https://img.shields.io/badge/Windows-x64-60A5FA)](#toca-tu-primera-melodía)

## Toca tu primera melodía

1. Descarga el ZIP portátil para Windows x64 de la [página de versiones](https://github.com/AlbertoBasalo/astro-beat/releases).
2. Extrae el ZIP en una carpeta donde puedas guardar archivos y abre `astro-beat.exe`.
3. En **Mis temas**, abre un tema y elige una pista compatible.
4. Ajusta la velocidad al **70 %** y pulsa **Reproducir**. Para repetir un pasaje, pausa y retrocede cinco segundos.

> [!IMPORTANT]
> La beta aún no lleva una firma de código que identifique a Alberto Basalo como editor. Windows puede mostrar un aviso de seguridad al abrir `astro-beat.exe`.

## Temas MIDI

Para empezar, abre **Canon 3** en **Mis temas**. Es el canon de Johann Pachelbel incluido en la beta 4. También puedes [descargar el MIDI del canon](https://bitmidi.com/uploads/21743.mid).

Descarga un MIDI y añádelo a **Mis temas** con **Abrir MIDI**. Elige una pista compatible y activa **Todas las demás** si quieres tocar con el acompañamiento.

En la versión de desarrollo, puedes buscar los temas de la tabla por título o artista en **Mis temas** y pulsar **Descargar y abrir**. El [fichero de repertorio](repertorio.json) recoge los enlaces de descarga y las páginas de origen en BitMidi.

| Descargar MIDI | Artista |
| --- | --- |
| [Oxygène Part 4](https://bitmidi.com/uploads/83298.mid) | Jean-Michel Jarre |
| [The Model](https://bitmidi.com/uploads/66734.mid) | Kraftwerk |
| [The Unknown Man](https://bitmidi.com/uploads/102732.mid) | Vangelis |
| [Blade Runner](https://bitmidi.com/uploads/107687.mid) | Vangelis |
| [Chariots of Fire](https://bitmidi.com/uploads/107688.mid) | Vangelis |

En la **versión de desarrollo**, Astro-beat separa los canales al abrir un MIDI de formato 0. Así puedes practicar la melodía y escuchar la percusión como acompañamiento. Estos tres arreglos requieren esa mejora.

| Descargar MIDI | Artista | Pistas compatibles |
| --- | --- | ---: |
| [Enola Gay](https://bitmidi.com/uploads/81602.mid) | Orchestral Manoeuvres in the Dark | 2 |
| [The Song of the Sun](https://bitmidi.com/uploads/70863.mid) | Mike Oldfield | 5 |
| [Theme from Chariots of Fire](https://bitmidi.com/uploads/102966.mid) | Vangelis | 4 |

> [!WARNING]
> Los MIDI de terceros conservan sus propias condiciones de uso. Consulta la página de origen de cada archivo y comprueba los permisos antes de redistribuirlo.

## Configuración portátil

Astro-beat guarda tus temas en `midi/` y recuerda la pista y la velocidad de cada uno. Para llevarte la biblioteca y los ajustes a otro equipo, copia la carpeta completa.

## Desarrollo

Astro-beat está en beta y, por ahora, es un proyecto de uso personal. Antes de publicar una versión estable, queda validar la sincronía y la cadencia de la guía al 70 % y al 100 %.

> [!TIP]
> Si quieres practicar con un teclado MIDI por cable o tocar desde el ordenador con el ratón o el teclado, consulta las opciones previstas en el [Roadmap](ROADMAP.md#a-futuro).

Instala [Bun](https://bun.com/docs/installation) y ejecuta estos comandos desde la raíz del repositorio.

| Comando | Resultado |
| --- | --- |
| `bun install --frozen-lockfile` | Instala las dependencias. |
| `bun run dev` | Sirve la interfaz para probarla en el navegador. |
| `bun start` | Abre la aplicación de escritorio en modo desarrollo. |
| `bun run verify` | Comprueba los tipos y ejecuta las pruebas. |

> [!NOTE]
> Para desarrollar la interfaz en el navegador basta Bun. Tauri usa Rust y Cargo para compilar la aplicación de escritorio, también al ejecutar `bun start`. Para esa modalidad, instala los [prerrequisitos de Tauri 2](https://v2.tauri.app/start/prerequisites/).

## Más información

[Producto](docs/product/product.brief.md) · [Diseño](docs/product/DESIGN.md) · [Arquitectura](docs/programming/programming.blueprint.md) · [Desarrollo y publicación](docs/process/process.playbook.md) · [Historial de cambios](CHANGELOG.md)

---

**Autoría y licencias**

[Alberto Basalo](https://albertobasalo.dev) · [Licencia MIT](LICENSE) para el código. [Audiowide](src/audiowide-LICENSE.txt) y los MIDI de terceros conservan sus propias condiciones de uso.
