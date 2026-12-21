# Astro-beat

> Practica melodías con una mano en tu teclado físico. Las notas caen hacia un teclado en pantalla y te indican qué tecla pulsar y cuándo.

[![Versión publicada](https://img.shields.io/github/v/release/AlbertoBasalo/astro-beat?include_prereleases&sort=semver&label=versi%C3%B3n)](https://github.com/AlbertoBasalo/astro-beat/releases)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-green)](LICENSE)
[![Windows x64](https://img.shields.io/badge/Windows-x64-60A5FA)](#toca-tu-primera-melodía)

## [Descargar Astro-beat para Windows x64 · Beta 9](https://github.com/AlbertoBasalo/astro-beat/releases/download/v0.1.0-beta.9/Astro-beat-0.1.0-beta.9-windows-x64-Setup.exe)

**¿Ya lo tienes instalado?** Abre **Mis temas** y pulsa **Buscar actualizaciones**.

> [!IMPORTANT]
> El instalador y la aplicación aún no llevan firma de código. Windows puede mostrar un aviso de editor desconocido.

## Toca tu primera melodía

1. [Descarga el instalador](https://github.com/AlbertoBasalo/astro-beat/releases/download/v0.1.0-beta.9/Astro-beat-0.1.0-beta.9-windows-x64-Setup.exe).
2. Ejecuta el instalador en español, elige si quieres un acceso directo en el escritorio y abre **Astro-beat** desde Inicio.
3. En **Mis temas**, abre un tema y elige una pista compatible.
4. Ajusta la velocidad al **70 %** y pulsa **Reproducir**. Para repetir un pasaje, pausa y retrocede cinco segundos.

Si prefieres la [versión portátil](https://github.com/AlbertoBasalo/astro-beat/releases/download/v0.1.0-beta.9/Astro-beat-0.1.0-beta.9-windows-x64.zip), extrae el ZIP en una carpeta donde puedas guardar archivos y abre `astro-beat.exe`.

## Personalizar el repertorio en Windows

Disponible desde la beta 9.

1. Guarda una copia de [repertorio.json](repertorio.json) junto a `astro-beat.exe`. Conserva `version` en 1.
2. Edita la lista `temas`. Cada entrada necesita `titulo`, `artista`, `archivo`, `status`, `url` y `paginaFuente`. Usa un nombre único terminado en `.mid` sin carpetas. Puedes añadir una lista `alias` con otros nombres de archivo.
3. Usa el formato de las direcciones HTTPS del ejemplo de BitMidi o MIDI-Karaoke. La página de origen debe pertenecer al mismo sitio que la descarga. Los estados válidos son `active`, `draft`, `failed` e `incompatible`.
4. Guarda el archivo en UTF-8 y reinicia Astro-beat. La lista sustituye las descargas disponibles y conserva los MIDI locales.

Si hay errores, verás un aviso y se usará el repertorio incluido. Para volver a él, cambia el nombre de la copia y reinicia.

## Temas MIDI

Desde la beta 7, **Mis temas** muestra la biblioteca y las descargas disponibles sin escribir en el buscador. Filtra por título o artista y borra el filtro para recuperar la lista completa. Puedes guardar un arreglo sin pistas compatibles para editarlo más adelante. Que haya pistas compatibles no garantiza que incluyan la melodía principal.

| Tema | Autor |
| --- | --- |
| [Canon en re mayor](https://bitmidi.com/uploads/21743.mid) | Johann Pachelbel |
| [Oxygène Part 4](https://bitmidi.com/uploads/83298.mid) | Jean-Michel Jarre |
| [The Unknown Man](https://bitmidi.com/uploads/102732.mid) | Vangelis |
| [The Model](https://bitmidi.com/uploads/66734.mid) | Kraftwerk |
| [Enola Gay](https://bitmidi.com/uploads/81602.mid) | Orchestral Manoeuvres in the Dark |
| [Blade Runner](https://bitmidi.com/uploads/107687.mid) | Vangelis |
| [Chariots of Fire](https://bitmidi.com/uploads/102966.mid) | Vangelis |
| [Now We Are Free (Gladiator, v2)](https://bitmidi.com/uploads/54916.mid) | Hans Zimmer y Lisa Gerrard |
| [The Song of the Sun](https://bitmidi.com/uploads/70863.mid) | Mike Oldfield |
| [Équinoxe Part 4](https://www.midi-karaoke.info/212df909.mid) | Jean-Michel Jarre |
| [Blade Runner (119 BPM)](https://www.midi-karaoke.info/213c2209.mid) | Vangelis |
| [Blade Runner (110 BPM)](https://www.midi-karaoke.info/21b804e1.mid) | Vangelis |
| [Hymne](https://www.midi-karaoke.info/213c27e5.mid) | Vangelis |
| [Chariots of Fire (versión alternativa)](https://bitmidi.com/uploads/107688.mid) | Vangelis |

### Editor de pistas

En **Mis temas**, pulsa **Pistas** junto a un archivo local. En la versión de desarrollo, el mezclador ocupa toda la ventana. Vuelve con **‹ Temas** o con **Escape**. **Solo** reproduce la pista desde su primera nota. **Mezcla** permite escuchar el conjunto. Ajusta el volumen y usa **Silenciar** para quitar un sonido de la escucha. **Guardar mezcla** conserva esos ajustes para el tema. En la versión de desarrollo, toca el deslizador para consultar el porcentaje. Pulsa **Guardar mezcla**, vuelve a **Mis temas** y abre el tema para practicar.

Desde la beta 9, marca **En práctica** al final de cualquier fila con notas válidas. Las pistas de acordes, percusión y efectos empiezan desmarcadas y se distinguen en azul en el selector. La guía ilumina todas las teclas simultáneas. En la versión de desarrollo, el margen izquierdo se ilumina durante las notas activas. El contador de cada pista indica cuánto falta para la siguiente nota, «Ahora» o «Fin».

Desde la beta 8, desmarca **En práctica** para quitar una pista del selector y conservarla en el acompañamiento. Pulsa **Guardar mezcla** para recordar la selección. Si desmarcas todas, al abrir el tema volverás al editor.

Marca **Excluir** en las pistas que quieras quitar de la copia y pulsa **Exportar MIDI**. Desde la beta 8, la fila se atenúa y deja de sonar en la previsualización hasta que pulses **Incluir** o cierres el editor. La copia aparece en la biblioteca con el volumen aplicado a cada nota. En el navegador también se descarga. El archivo original permanece intacto.

## Tus temas y ajustes

El instalador usa de forma predeterminada `%LOCALAPPDATA%\Astro-beat`. Al desinstalar desde Windows se conservan los temas y ajustes en esa carpeta. Vuelve a instalar en la misma ubicación para recuperarlos. Si ya usas el ZIP, puedes seguir actualizando tu copia desde **Mis temas**. El instalador no importa automáticamente esos datos.

Astro-beat guarda tus temas en `midi/` y recuerda la pista y la velocidad de cada uno. En la edición portátil, para llevarte la biblioteca y los ajustes a otro equipo, copia la carpeta completa.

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
| `bun run release` | Genera el instalador, el ZIP y sus sumas SHA-256 en Windows x64. |
| `bun run verify` | Comprueba los tipos y ejecuta las pruebas. |

> [!NOTE]
> Para desarrollar la interfaz en el navegador basta Bun. Tauri usa Rust y Cargo para compilar la aplicación de escritorio, también al ejecutar `bun start`. Para esa modalidad, instala los [prerrequisitos de Tauri 2](https://v2.tauri.app/start/prerequisites/).

## Más información

[Producto](docs/product/product.brief.md) · [Diseño](docs/product/DESIGN.md) · [Arquitectura](docs/programming/programming.blueprint.md) · [Desarrollo y publicación](docs/process/process.playbook.md) · [Historial de cambios](CHANGELOG.md)

---

**Autoría y licencias**

[Alberto Basalo](https://albertobasalo.dev) · [Licencia MIT](LICENSE) para el código. [Audiowide](src/audiowide-LICENSE.txt) y los MIDI de terceros conservan sus propias condiciones de uso.
