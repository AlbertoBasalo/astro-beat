# Astro-beat — Blueprint técnico

> La aplicación lee archivos MIDI locales y sincroniza la guía visual con el sonido.

## Tecnologías

| Capa | Tecnología | Motivo |
| --- | --- | --- |
| Desarrollo | Bun y Vite | Ejecutar las pruebas del motor sin abrir la ventana y compilar la interfaz por separado. |
| Escritorio | Tauri 2, Rust y WebView2 | Usar la interfaz web en Windows y gestionar archivos y actualizaciones desde el puente nativo. |
| Audio | WebAudio TinySynth | Reproducir los instrumentos MIDI sin conexión. |

## Arquitectura

Consulta las [decisiones de arquitectura](ADR.md).

Tauri 2 abre la interfaz en WebView2 para Windows. Vite compila el HTML, el CSS y el TypeScript.
Mantén la lógica del MVP en TypeScript sin framework de interfaz. El puente nativo prepara la actualización portátil y permite descargar MIDI de las fuentes autorizadas.
El [diagrama de arquitectura](architecture.diagram.md) muestra el arranque y la distribución.

### Organización de src

El arranque coordina las funcionalidades mediante módulos comunes.
Consulta el [mapa de módulos](organizacion-src.md).

### Actualización de Windows

La [consulta](../../src/features/updates/updates.ts) compara hasta cien publicaciones de GitHub con la versión instalada. El [puente de Windows](../../src-tauri/src/updates.rs) comprueba el canal y la versión de nuevo. Solo se habilita en compilaciones de distribución x64.
El [script integrado](../../scripts/update.ps1) descarga en una carpeta temporal junto al ejecutable y verifica el paquete antes de extraer. El modo personal compara SHA-256 y nombre. Con clave pública exige firma. El script avisa al proceso principal, espera su salida y reemplaza solo los cinco archivos de la aplicación. Conserva una copia para deshacer cambios si falla la sustitución.

### Biblioteca de temas

La apertura y el guardado admiten los dos formatos de biblioteca.
Consulta el [catálogo, los archivos y los ajustes](biblioteca.md).

### Lectura de archivos MIDI

El [lector](../../src/shared/midi/midi.ts) admite los formatos SMF 0 y 1 con división por pulsos por negra. En formato 0 con varios canales de notas, presenta una pista por canal en orden numérico. El archivo original se conserva intacto.
Convierte los pulsos en tiempos según los cambios de tempo.
Conserva la altura, el inicio, la duración, el canal, el programa y la intensidad de cada nota.

### Motor de práctica

El [motor](../../src/shared/audio/player.ts) calcula la posición según el tiempo transcurrido y la velocidad. La afinación permanece constante.
La pantalla del mezclador oculta la biblioteca mientras se usa. Al salir detiene la escucha y devuelve el foco al tema. El [estado de edición](../../src/features/editor/editing.ts) calcula la mezcla, la versión y los bytes de exportación. La [escucha](../../src/features/editor/preview.ts) recibe el reloj y la salida de audio. El [editor](../../src/features/editor/editor.ts) comparte el lector y el motor de audio con la práctica. La línea de tiempo representa la intensidad máxima por píxel. Solo se redibuja al cambiar las dimensiones. La barra vertical comparte el reloj de la escucha. Los botones de mezcla conservan los porcentajes anteriores hasta el primer ajuste. El volumen efectivo de una pista silenciada es cero. La escucha individual y las exclusiones son temporales. Las exclusiones afectan a la previsualización y a la copia. El selector filtra las pistas sin cambiar el acompañamiento. La exportación aplica el volumen a la intensidad de las notas y conserva los eventos de tempo. Para el formato 0 excluye canales y para el formato 1 excluye pistas. En 0.1.0 importa la copia con otro nombre. En Mi repertorio la exporta fuera de la carpeta sin crear una versión.

La [sesión](../../src/features/practice/session.ts) conserva la posición al cambiar de pista y actualiza el teclado y la mezcla.
La duración del tema incluye la última nota válida de todas las pistas.

### Interfaz de práctica

Usa HTML y Blades CSS para los controles. Aplica el [sistema de diseño](../product/DESIGN.md) también a la [guía](../../src/features/practice/guide.ts).
Dibuja el teclado y las notas en Canvas 2D con `requestAnimationFrame`.
Usa `performance.now()` en los controles. Calcula cada posición desde el reloj para evitar retrasos si se pierde un fotograma.

### Sonido

La [mezcla](../../src/shared/audio/mix.ts) admite acordes en el acompañamiento.
El [reproductor](../../src/shared/audio/playback.ts) programa las notas con antelación mediante Web Audio.
Sincroniza de nuevo el sonido al cambiar la velocidad, la pista o el modo de escucha.
El [sintetizador](../../src/shared/audio/synth.ts) usa WebAudio TinySynth sin conexión. El canal 10 controla la percusión.

## Integridad de los datos

Comprueba que el inicio y la duración sean finitos. El inicio debe ser cero o positivo y la duración debe ser positiva.
La altura MIDI debe ser un entero entre 0 y 127.
El selector excluye pistas vacías y datos inválidos. La selección manual permite añadir percusión, efectos y pistas con notas simultáneas. La marca manual distingue la elección expresa de los valores predeterminados de la beta 8.
La guía acorta hasta 70 ms el final de una nota si la siguiente empieza y termina después. La recomendación automática excluye ataques simultáneos, notas contenidas y reataques ambiguos. La guía manual conserva las notas superpuestas y resalta todas las teclas activas. Un índice de finales máximos permite buscar la actividad por tiempo en la guía y el mezclador. El audio conserva las duraciones originales.
Ordena por dificultad creciente según rapidez, saltos y extensión. Deja los fragmentos de menos de cuatro notas al final y conserva el número de pista original.
El selector usa azul para las pistas manuales. Para las recomendadas usa verde por debajo de 5, amarillo desde 5 y naranja desde 8. El aviso de entrada se calcula con la posición y la velocidad de práctica. Solo se activa en silencios de al menos tres segundos reales.
Consulta los casos de apertura en la [Feature de biblioteca](../product/features/F0001.abrir-midi.feature).

## Desarrollo local

Prepara el [entorno de desarrollo](../../README.md#desarrollo). Comprueba la versión de Bun en [package.json](../../package.json).
Usa `bun run build` para la interfaz y `bun run build:desktop` para el ejecutable.

## Requisitos

Consulta las [restricciones B1 a B16 y sus comprobaciones](constraints.md). Los [escenarios](../product/features/README.md) describen el comportamiento de cada función.

## Verificación

Sigue los [criterios de cierre](../../AGENTS.md#criterios-de-cierre).

Usa las herramientas nativas de Bun cuando cubran el caso.
Prueba el lector y el motor sin abrir la ventana.
Cubre archivos inválidos, solapamientos, cambios de tempo y selección de pista.
Comprueba la relación entre nota y tecla, la pausa, el reinicio y las velocidades extremas.

## Distribución

La [clave de caché](../../scripts/cargo-cache.ts) depende del compilador, la plataforma y los manifiestos de Cargo. Ignora la versión de Astro-beat. Solo `main` guarda la caché después de retirar los artefactos de la aplicación. Los tags reutilizan las dependencias y compilan la aplicación con los archivos del tag.

Sigue el [Playbook](../process/process.playbook.md#release-portátil-en-windows) para generar el ZIP de Windows x64 y verificar [la publicación](../product/features/F0005.publicacion.feature).
