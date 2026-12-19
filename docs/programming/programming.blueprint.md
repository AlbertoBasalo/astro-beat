# Astro-beat — Blueprint técnico

> Astro-beat usa Tauri 2 con la plantilla Vanilla TypeScript de Vite. Bun gestiona dependencias, scripts, tipos y pruebas.

## Arquitectura

Mantener la lógica del MVP en TypeScript, sin framework de interfaz ni código Rust propio. El [diagrama de arquitectura](architecture.diagram.md) muestra cómo se relacionan Tauri y la interfaz.

### Biblioteca de temas

La [configuración portátil](specs/archive/S0010.configuracion.spec.md) sustituye el almacenamiento de [S0005](specs/archive/S0005.temas.spec.md). La [biblioteca](../../src/library.ts) enumera los MIDI de primer nivel al abrir o recuperar el foco y al volver de la práctica. [S0011](specs/archive/S0011.biblioteca.spec.md) conserva las selecciones sin límite de ocho en temas.json y las preferencias generales en config.json. Las rutas apuntan a copias en midi/. Las escrituras se serializan. Un error de lectura bloquea la sobrescritura del JSON afectado durante esa ejecución.

En Windows, [archivos](../../src/files.ts) usa el plugin oficial de Tauri con [permisos acotados](../../src-tauri/capabilities/portable.json) junto al ejecutable. Los JSON se reemplazan desde temporales. En navegador se usa la carpeta portable de OPFS. Si falta el historial nuevo, [recents.ts](../../src/recents.ts) recupera los datos anteriores del origen actual.

- `config.json` guarda la velocidad para temas nuevos (100, 90 o 70), el sonido (`midi` o `piano`) y la escucha (`elegida`, `otras`, `todas` o `silencio`).
- `temas.json` guarda las preferencias de los temas abiertos con ruta relativa, fecha de último uso y, al elegir una pista, su número y velocidad. La velocidad del tema tiene prioridad sobre la general.

### Lectura de archivos MIDI

- Responsabilidad. Leer el archivo `.mid` local, identificar sus pistas y convertir las notas de la pista elegida a una línea de tiempo que respete el tempo del archivo.
- Entorno. TypeScript con el lector local de S0001 (SMF 0 y 1 con división por pulsos por negra) para leer el archivo en el WebView y obtener las notas de cada pista. Consulta el [lector MIDI](../../src/midi.ts).
- Interfaz. Recibe el contenido del archivo y devuelve las pistas disponibles y, para una pista seleccionada, las alturas, los instantes de inicio y las duraciones de las notas.

### Motor de práctica

- Responsabilidad. Calcular el estado de cada nota a partir de la melodía y el tiempo transcurrido.
- Entorno. TypeScript ejecutable con Bun para las pruebas, sin dependencias de la ventana.
- Interfaz. Recibe la melodía de una sola pista y la posición de reproducción. Calcula qué notas deben mostrarse y su distancia temporal al instante de pulsación. La posición avanza al ritmo seleccionado, se conserva en pausa y vuelve al inicio al reiniciar.

El [cambio de pista](specs/archive/S0009.cambio-pista.spec.md) conserva el reloj, reconstruye el teclado y actualiza la mezcla según la selección.

El [selector](../../src/session.ts) alterna entre 100 %, 90 % y 70 %. El [motor](../../src/player.ts) aplica el ritmo sin alterar la afinación.

### Interfaz de práctica

- Responsabilidad. Abrir archivos, presentar sus pistas, dibujar el teclado y las notas, y manejar los controles de reproducción, pausa, reinicio y velocidad.
- Entorno. HTML, CSS y TypeScript sin framework de UI, con Vite para el desarrollo y la compilación del frontend.
- Estilos. Usar Blades CSS para los elementos HTML y los colores del [sistema de diseño](../product/DESIGN.md) también en el lienzo. [Blades CSS](https://blades.dev/).
- Interfaz. Consume el estado del motor y traduce sus notas a posiciones sobre el teclado. La posición se calcula desde el tiempo transcurrido, para que un fotograma perdido no acumule retraso.
- Renderizado. Dibujar notas y teclado con Canvas 2D y programar los fotogramas con `requestAnimationFrame`. Usar performance.now() también en los controles para sincronizar la animación con el motor, con un objetivo de 60 fps durante la reproducción en la Surface. Los controles se implementan con elementos HTML.

### Ventana de escritorio

- Responsabilidad. Abrir la interfaz en una ventana y gestionar su ciclo de vida.
- Entorno. Tauri 2 con WebView2 en Windows. El MVP registra el plugin oficial de archivos en el arranque de Tauri, sin lógica de aplicación ni comandos Rust propios. [Creación de proyectos Tauri](https://v2.tauri.app/start/create-project/) · [Tauri con Vite](https://v2.tauri.app/start/frontend/vite/).

### Instrumentos MIDI, piano y silencio

- Responsabilidad. La [mezcla](../../src/mix.ts) permite escuchar la pista elegida, las demás o todas, y admite silencio. La guía usa únicamente la elegida. Todas las modalidades comparten el reloj hasta el final de la última nota válida del tema.
- Síntesis local con Web Audio, envolventes y armónicos. Programar las notas con antelación y resincronizar al cambiar la velocidad o cambiar el modo de escucha. La [escucha multipista](specs/archive/S0006.escucha.spec.md) incluye acordes en el acompañamiento y conserva el piano como opción.
- El [sintetizador](../../src/synth.ts) usa WebAudio TinySynth 1.1.3 sin red. El [lector](../../src/midi.ts) conserva el canal, el programa al inicio de cada nota y la intensidad. El canal 10 dispara percusión. El [reproductor](../../src/playback.ts) comparte el reloj y la mezcla entre ambos sonidos. Véase [S0007](specs/archive/S0007.sintetizador.spec.md).

## Integridad de los datos

Validar el archivo y la pista antes de iniciar la sesión. La [mezcla](../../src/mix.ts) admite acordes en el acompañamiento. La pista elegida debe contener notas sin solapamientos, con instantes de inicio finitos y no negativos, duraciones positivas y alturas representables en el teclado. Si hay pistas con notas simultáneas, ofrecer solo las pistas compatibles en el selector. Si el archivo es ilegible o ninguna pista sirve, mostrar un aviso en la biblioteca y permitir elegir otro tema.

## Desarrollo local

Comprobar el entorno con `bun --version`. La referencia inicial es Bun 1.4.5. Para compilar Tauri en Windows se necesitan Rust, Microsoft C++ Build Tools y WebView2. Seguir los [primeros pasos](../../README.md#desarrollo) y ejecutar `bun start`. Usar `bun run build` para compilar la interfaz. [Bun 1.4.5](https://github.com/oven-sh/bun/releases/tag/bun-v1.4.5) · [Prerrequisitos de Tauri](https://v2.tauri.app/start/prerequisites/) · [Desarrollo con Tauri](https://v2.tauri.app/develop/).

## Requisitos

Consultar las [Specs](specs/) y su [archivo](specs/archive/). Usar la [plantilla Spec](https://github.com/AIDDlabs/AIDDbook/blob/v0.9.7/examples/templates/docs/programming/specs/id.slug.spec.md) cuando la ruta de cambio requiera una especificación.

## Verificación

Preferir las herramientas nativas de Bun siempre que cubran el caso. Al incorporar código, ejecutar `bun check` para comprobar tipos y `bun test` con `bun:test` para probar la lectura y el motor. Cubrir archivos inválidos, selección en archivos multipista, pistas con notas solapadas, cambios de tempo del archivo, correspondencia nota-tecla, pausa, reinicio y los extremos de velocidad. [Tipos en Bun](https://bun.com/docs/runtime/check) · [Pruebas en Bun](https://bun.com/docs/test).

## Distribución

Usar `bun run build:desktop` para generar el ejecutable o seguir el [Playbook](../process/process.playbook.md#release-portátil-en-windows) para crear el ZIP con `bun run release`. El paquete de Windows x64 requiere WebView2. Consulta la [distribución por versión](specs/S0008.release.spec.md). [Instaladores de Tauri para Windows](https://v2.tauri.app/distribute/windows-installer/).
