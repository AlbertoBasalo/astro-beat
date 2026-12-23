# Astro-beat — Blueprint técnico

> La aplicación lee archivos MIDI locales y sincroniza la guía visual con el sonido.

## Tecnologías

Bun 1.5.0 ejecuta las tareas y las pruebas. Aplica el formato con `bun run format`. Tauri 2 conecta Rust y TypeScript en Windows.

## Arquitectura

Consulta las [decisiones de arquitectura](ADR.md).

Tauri 2 abre la interfaz en WebView2 para Windows. Vite compila el HTML, el CSS y el TypeScript.
Mantén la lógica del MVP en TypeScript sin framework de interfaz. El puente nativo prepara la actualización portátil y permite descargar MIDI de las fuentes autorizadas.
El [diagrama de arquitectura](architecture.diagram.md) muestra el arranque y la distribución.

### Actualización de Windows

La [consulta](../../src/updates.ts) compara hasta cien publicaciones de GitHub con la versión instalada. El [puente de Windows](../../src-tauri/src/updates.rs) comprueba el canal y la versión de nuevo. Solo se habilita en compilaciones de distribución x64.
El [script integrado](../../scripts/update.ps1) descarga en una carpeta temporal junto al ejecutable y verifica el paquete antes de extraer. El modo personal compara SHA-256 y nombre. Con clave pública exige firma. El script avisa al proceso principal, espera su salida y reemplaza solo los cinco archivos de la aplicación. Conserva una copia para deshacer cambios si falla la sustitución.

### Biblioteca de temas

El [buscador](../../src/search.ts) combina los nombres locales con el [repertorio](../../repertorio.json) incluido al compilar o con el repertorio portátil validado al abrir Astro-beat en Windows. Cada entrada identifica su archivo, título, artista, estado (`status`), URL de descarga y página de origen. El filtro local muestra todos los estados. Distingue los borradores (`draft`), los temas activos (`active`), los pendientes de revisión (`failed`) y los que carecen de pistas compatibles (`incompatible`). Reconoce los nombres de archivo del catálogo, de origen y alternativos. El lector valida el MIDI antes de guardarlo. Solo una pista compatible permite iniciar la práctica.

Para MIDI-Karaoke, el servidor de desarrollo admite las URL del catálogo integrado. El puente de Windows admite también los archivos MIDI del catálogo portátil con identificador hexadecimal de ocho cifras. BitMidi admite descargas directas. Se rechazan las redirecciones.

La [biblioteca](../../src/library.ts) lee los archivos `.mid` del primer nivel de `midi/`.
Actualiza la lista al abrir la ventana, recuperar el foco o volver de la práctica.
Al importar, copia el archivo. Si el mismo nombre identifica otro contenido, añade un sufijo numérico.

En Windows, [files.ts](../../src/files.ts) usa el plugin oficial de Tauri con [permisos limitados](../../src-tauri/capabilities/portable.json).
La aplicación guarda los datos junto al ejecutable. El [instalador NSIS](../../src-tauri/installer.json) usa la cuenta actual. El [paso posterior a la instalación](../../src-tauri/installer.nsh) copia el canon a `midi/` solo si falta. El desinstalador gestiona la copia de `samples/` y deja intactos `midi/`, `temas.json` y `config.json`. Ambas ediciones se actualizan con el ZIP. En el navegador usa la carpeta `portable` de OPFS.

- `config.json` guarda la velocidad inicial, el sonido y el modo de escucha.
- `temas.json` guarda la ruta relativa, el último uso, la pista, la velocidad y la mezcla opcional de cada tema. Cada posición de la mezcla conserva el volumen, el silencio y la inclusión en el selector de práctica. Si falta esta preferencia, se incluyen todas las pistas compatibles.
- La velocidad del tema tiene prioridad sobre la general. Si falta el historial, [recents.ts](../../src/recents.ts) intenta recuperar el anterior.

Serializa las escrituras. Sustituye cada JSON mediante un archivo temporal.
Aplica B3 por separado a cada archivo.

### Lectura de archivos MIDI

El [lector](../../src/midi.ts) admite los formatos SMF 0 y 1 con división por pulsos por negra. En formato 0 con varios canales de notas, presenta una pista por canal en orden numérico. El archivo original se conserva intacto.
Convierte los pulsos en tiempos según los cambios de tempo.
Conserva la altura, el inicio, la duración, el canal, el programa y la intensidad de cada nota.

### Motor de práctica

El [motor](../../src/player.ts) calcula la posición según el tiempo transcurrido y la velocidad. La afinación permanece constante.
La pantalla del mezclador oculta la biblioteca mientras se usa. Al salir detiene la escucha y devuelve el foco al tema. El [editor](../../src/editor.ts) comparte el lector y el motor de audio con la práctica. La línea de tiempo representa la intensidad máxima por píxel. Solo se redibuja al cambiar las dimensiones. La barra vertical comparte el reloj de la escucha. Los botones de mezcla conservan los porcentajes anteriores hasta el primer ajuste. El volumen efectivo de una pista silenciada es cero. La escucha individual y las exclusiones son temporales. Las exclusiones afectan a la previsualización y a la copia. El selector filtra las pistas sin cambiar el acompañamiento. La exportación aplica el volumen a la intensidad de las notas y conserva los eventos de tempo. Para el formato 0 excluye canales y para el formato 1 excluye pistas. Guarda la copia con otro nombre mediante la importación de la biblioteca.

La [sesión](../../src/session.ts) conserva la posición al cambiar de pista y actualiza el teclado y la mezcla.
La duración del tema incluye la última nota válida de todas las pistas.

### Interfaz de práctica

Usa HTML y Blades CSS para los controles. Aplica el [sistema de diseño](../product/DESIGN.md) también a la [guía](../../src/guide.ts).
Dibuja el teclado y las notas en Canvas 2D con `requestAnimationFrame`.
Usa `performance.now()` en los controles. Calcula cada posición desde el reloj para evitar retrasos si se pierde un fotograma.

### Sonido

La [mezcla](../../src/mix.ts) admite acordes en el acompañamiento.
El [reproductor](../../src/playback.ts) programa las notas con antelación mediante Web Audio.
Sincroniza de nuevo el sonido al cambiar la velocidad, la pista o el modo de escucha.
El [sintetizador](../../src/synth.ts) usa WebAudio TinySynth sin conexión. El canal 10 controla la percusión.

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

- `B1` La aplicación deberá permitir el uso de la biblioteca local y la práctica sin conexión a Internet.
- `B2` La aplicación deberá mantener los controles accesibles por tacto y teclado, con nombre accesible y foco visible.
- `B3` Si falla la lectura de un archivo de configuración o historial, entonces la aplicación deberá impedir su sobrescritura durante esa ejecución.

- `B4` El paquete deberá funcionar en Windows x64 con WebView2 sin instalar el entorno de desarrollo.
- `B5` El cálculo de cadencia deberá excluir los intervalos en pausa de las rachas bajo 55 fps.
- `B6` Antes de publicar la versión estable, la validación deberá documentar sincronía, fps y racha máxima bajo 55 fps al 70 % y al 100 % en una Surface a 60 Hz.
- `B7` El empaquetado deberá verificar cada archivo frente al original y conservar las rutas relativas de los MIDI seleccionados.
- `B8` La distribución beta deberá incluir el ejecutable, la guía, las licencias y solo `midi/canon-3.astro-beat.mid` como tema. El SHA-256 del ZIP deberá coincidir con el de `SHA256SUMS.txt`.
- `B9` Si el tag difiere de la versión de cualquiera de los manifiestos de Bun, Tauri o Cargo, entonces la compilación deberá detenerse.
- `B10` La caché deberá excluir los artefactos propios de Astro-beat y distinguir cambios de compilador y dependencias sin invalidarse por la versión de la aplicación.
- `B11` El actualizador deberá consultar GitHub solo a petición del usuario y descargar el paquete solo con su consentimiento.
- `B12` El instalador deberá aceptar solo versiones posteriores para Windows x64 del repositorio del proyecto. Antes de extraer deberá verificar el SHA-256 en la edición personal o exigir una firma válida si integra clave pública.
- `B13` El instalador deberá esperar a que terminen las escrituras y se cierre la aplicación antes de sustituir únicamente el ejecutable, las licencias y las instrucciones.
- `B14` Si faltan permisos de escritura o falla la verificación, entonces el instalador deberá mantener intactos los archivos de la instalación.
- `B15` El sistema deberá conservar los MIDI personales y los dos JSON durante la reinstalación, actualización y desinstalación.
- `B16` El sistema deberá generar una suma SHA-256 independiente para el instalador sin cambiar el manifiesto del ZIP que leen las betas anteriores.

B6 conserva el criterio de validación de S0003R3.

Comprueba B1 sin red, B2 con tacto y Tab en la biblioteca, el mezclador y la práctica y B3 con copias dañadas de cada JSON. Compara los archivos antes y después.

## Verificación

Ejecuta `bun run verify` para comprobar formato, análisis estático, tipos y pruebas. Verifica B4 a B7 con la [prueba en Surface](../process/PRUEBA.txt) y el paquete extraído. Para B8 a B16 comprueba el tag, la caché, las sumas y la conservación de datos según el [Playbook](../process/process.playbook.md#release-portátil-en-windows).

Usa las herramientas nativas de Bun cuando cubran el caso.
Prueba el lector y el motor sin abrir la ventana.
Cubre archivos inválidos, solapamientos, cambios de tempo y selección de pista.
Comprueba la relación entre nota y tecla, la pausa, el reinicio y las velocidades extremas.

## Distribución

La [clave de caché](../../scripts/cargo-cache.ts) depende del compilador, la plataforma y los manifiestos de Cargo. Ignora la versión de Astro-beat. Solo `main` guarda la caché después de retirar los artefactos de la aplicación. Los tags reutilizan las dependencias y compilan la aplicación con los archivos del tag.

Sigue el [Playbook](../process/process.playbook.md#release-portátil-en-windows) para generar el ZIP de Windows x64 y verificar [la publicación](../product/features/F0005.publicacion.feature).
