# Astro-beat — Programación

> Este documento explica con qué está hecho Astro-beat, qué hace cada parte y qué no se puede romper. Es la sección Programación de [AGENTS](../AGENTS.md#programación).

## Tecnologías

- **Interfaz:** TypeScript sin framework, porque la lógica se prueba sin abrir la ventana. Bun ejecuta las pruebas y Vite compila.
- **Escritorio:** Tauri 2, Rust y WebView2, porque la misma interfaz web funciona en Windows, con acceso a archivos y actualizaciones.
- **Audio:** WebAudio TinySynth, porque reproduce los instrumentos MIDI sin conexión.
- **Controles:** HTML y Blades CSS, con el [sistema de diseño](product/DESIGN.md). La guía usa Canvas 2D.

| Orden | Para qué |
| --- | --- |
| `bun run dev` | Abrir la interfaz en el navegador |
| `bun start` | Abrir la aplicación de escritorio. Necesita los [requisitos de Tauri 2](https://v2.tauri.app/start/prerequisites/) |
| `bun run format` | Dar formato al código, los scripts, las pruebas y la configuración |
| `bun lint --max-warnings=0 src` | Analizar solo `src/` |
| `bun run check` | Comprobar formato, análisis estático y tipos |
| `bun run verify` | Ejecutar `check` y después las pruebas |
| `bun run build` y `bun run build:desktop` | Compilar la interfaz y el ejecutable |

## Arquitectura

### De los archivos a la ventana

```mermaid
flowchart TD
  A["src/ e index.html"] --> V["Vite"]
  V -->|Desarrollo| D["Servidor local en 127.0.0.1:1420"]
  V -->|Distribución| B["dist/ · HTML, JavaScript, CSS y fuente"]
  C["src-tauri/ · configuración, icono y arranque en Rust"] --> T["Tauri y Cargo"]
  B -->|Recursos integrados| T
  T --> E["astro-beat.exe"]
  E --> W["Ventana con WebView2"]
  D -->|Solo en desarrollo| W
  W <-->|Plugin de archivos| P["config.json, temas.json y midi/ junto al ejecutable"]
  W <-->|Puente de Rust| R["Mi repertorio · carpeta elegida en Windows"]
  M["Archivo MIDI local"] -->|Lo elige el usuario| W
```

- **`src/`:** la aplicación. Lee el MIDI, calcula cuándo toca cada nota, dibuja la guía y reproduce el sonido.
- **`src-tauri/`:** el proyecto nativo. Para cambiar el sonido o la caída de las notas basta con editar TypeScript.
- **`dist/` y `src-tauri/target/`:** se regeneran al compilar.

### Cómo se abre un tema

```mermaid
flowchart TD
  L["Biblioteca · rows.ts"] --> M["main.ts"]
  C["Mi repertorio · collection.ts"] --> M
  M --> O["app/opening.ts · openMidi"]
  O --> S["app/songs.ts · obtener el tema"]
  S --> T["Leer el MIDI y seleccionar la pista"]
  T -->|Problema| A["Mostrar el aviso en la biblioteca"]
  T -->|Tema preparado| W["app/workspace.ts"]
  W -->|Editar pistas| E["features/editor"]
  W -->|Practicar| P["features/practice"]
```

- **Apertura:** intenta recuperar la pista guardada. Si ya no es compatible, elige otra o abre el editor, según el origen del tema.

### Dónde está cada cosa

- **`main.ts`:** inicia la aplicación y conecta la biblioteca con la ventana.
- **`app/`:** coordina varias funcionalidades mediante parámetros y funciones.
- **`features/`:** cada carpeta es una funcionalidad. Usa solo sus módulos y los de `shared/`.
- **`shared/`:** el código común. No depende de `app/` ni de `features/`.

| Si quieres cambiar… | Empieza por… |
| --- | --- |
| Las filas de la biblioteca o el filtro | [Filas](../src/features/library/rows.ts) y [búsqueda](../src/features/library/search.ts) |
| La ficha de un tema o la migración | [Colección](../src/app/collection.ts), [repertorio](../src/features/repertoire/repertoire.ts) y [migración](../src/features/repertoire/migration.ts) |
| La guía visual o los controles de práctica | [Guía](../src/features/practice/guide.ts) y [sesión](../src/features/practice/session.ts) |
| La mezcla y la preescucha del editor | [Edición](../src/features/editor/editing.ts) y [preescucha](../src/features/editor/preview.ts) |
| La consulta de versiones | [Actualizaciones](../src/features/updates/updates.ts) |
| La lectura de notas o la reproducción | [MIDI](../src/shared/midi/midi.ts) y [audio](../src/shared/audio/playback.ts) |
| Los datos de un tema | [Catálogo](../src/shared/songs/catalog.ts), [nombres](../src/shared/songs/names.ts), [ajustes](../src/shared/songs/settings.ts) y [selección de pista](../src/shared/songs/tracks.ts) |
| El acceso a los archivos | [Biblioteca local](../src/shared/storage/files.ts) y [carpetas de Mi repertorio](../src/shared/storage/disk.ts) |

### Reglas de las partes

- **Reloj:** la guía y el audio calculan su posición con el tiempo transcurrido, para evitar retrasos si se pierde un fotograma. La velocidad no cambia la afinación.
- **Lector MIDI:** admite los formatos SMF 0 y 1. En el formato 0 presenta una pista por canal. El archivo original no se modifica.
- **Notas:** el inicio debe ser cero o positivo, la duración positiva y la altura un entero entre 0 y 127.
- **Notas solapadas:** la guía acorta hasta 70 ms el final de una nota si la siguiente empieza y termina después. El audio conserva las duraciones originales.
- **Recomendación de pistas:** excluye ataques simultáneos, notas contenidas y reataques ambiguos. Ordena por rapidez, saltos y extensión, y deja al final los fragmentos de menos de cuatro notas.
- **Editor:** usa el mismo lector y motor de audio que la práctica. La escucha individual y las exclusiones son temporales, y afectan a la previsualización y a la copia.
- **Exportación:** aplica el volumen a la intensidad de las notas y conserva el tempo. En el formato 0 excluye canales y en el formato 1 excluye pistas.
- **Biblioteca y repertorio:** consulta el [catálogo, los archivos y los ajustes](programming/biblioteca.md).
- **Actualizador:** compara la versión instalada con las publicaciones de GitHub. El script verifica el paquete, espera a que se cierre la aplicación, reemplaza solo sus cinco archivos y conserva una copia para deshacer el cambio.
- **Caché de Cargo:** depende del compilador, la plataforma y los manifiestos. Solo `main` la guarda.

### Decisiones

- `ADR 1` La interfaz compilada se carga en WebView2 con Tauri, porque la práctica debe funcionar en Windows sin servidor. Rust limita el acceso a las funciones nativas.
- `ADR 2` En la biblioteca de 0.1.0, los MIDI y los JSON están junto al ejecutable, porque el usuario puede trasladarlos con la aplicación. El instalador trabaja por usuario y separa sus archivos de los personales. En el navegador se usa OPFS.
- `ADR 3` El instalador y la edición portátil se actualizan con el mismo ZIP y su SHA-256, porque así se publica la edición personal sin gestionar claves. Una compilación con clave pública exige además una firma válida.
- `ADR 4` Mi repertorio vive en una carpeta que elige el usuario, con un JSON por tema y un MIDI completo por versión, porque así se limitan los conflictos y cada versión se abre sola. Las referencias son relativas a la carpeta. Un servicio como OneDrive hace la sincronización.
- `ADR 5` La apertura y la edición usan [dos adaptadores](../src/app/songs.ts), porque la biblioteca anterior identifica un MIDI por su ruta y Mi repertorio por tema, arreglo y versión. Las escrituras de práctica pasan por una cola que la aplicación espera antes de actualizarse.
- `ADR 6` El código se organiza por funcionalidades, porque la práctica y el editor comparten reglas y trabajan con los dos formatos de biblioteca. Empieza en la funcionalidad que usa el código, y llévalo a `shared/` cuando varias lo necesiten.

### Pruebas

- **Lector y motor:** pruébalos sin abrir la ventana. Usa las herramientas de Bun cuando cubran el caso.
- **Casos del MIDI:** archivos inválidos, solapamientos, cambios de tempo y selección de pista.
- **Casos de la práctica:** relación entre nota y tecla, pausa, reinicio y velocidades extremas.

## Requisitos

Las [Features](product/features/) describen el comportamiento. Estos límites afectan a todo el sistema:

- `B1` La aplicación deberá permitir el uso de la biblioteca local y la práctica sin conexión a Internet. **Comprobación:** Abre un tema guardado y practica sin red.
- `B2` La aplicación deberá mantener los controles accesibles por tacto y teclado, con nombre accesible y foco visible. **Comprobación:** Recorre la biblioteca, el mezclador y la práctica con Tab y por tacto. Revisa el foco y los nombres accesibles.
- `B3` Si falla la lectura de un archivo de configuración o historial, entonces la aplicación deberá impedir su sobrescritura durante esa ejecución. **Comprobación:** Daña una copia de cada JSON en una biblioteca de prueba. Compara los archivos antes y después de cerrar la aplicación.
- `B4` El paquete deberá funcionar en Windows x64 con WebView2 sin instalar el entorno de desarrollo. **Comprobación:** Abre el ZIP extraído en Windows x64 con WebView2 y sin herramientas de desarrollo.
- `B5` El cálculo de cadencia deberá excluir los intervalos en pausa de las rachas bajo 55 fps. **Comprobación:** Intercala una pausa entre dos rachas bajo 55 fps. Comprueba que se midan por separado.
- `B6` Antes de publicar la versión estable, la validación deberá documentar sincronía, fps y racha máxima bajo 55 fps al 70 % y al 100 % en una Surface a 60 Hz. **Comprobación:** Registra ambas velocidades con la [prueba en Surface](process/surface.md).
- `B7` El empaquetado deberá verificar cada archivo frente al original y conservar las rutas relativas de los MIDI seleccionados. **Comprobación:** Compara las rutas y el contenido de los MIDI del paquete con los originales.
- `B8` La distribución beta deberá incluir el ejecutable, la guía, las licencias y solo `midi/canon-3.astro-beat.mid` como tema. El SHA-256 del ZIP deberá coincidir con el de `SHA256SUMS.txt`. **Comprobación:** Revisa el contenido del ZIP y compara su suma con el manifiesto.
- `B9` Si el tag difiere de la versión de cualquiera de los manifiestos de Bun, Tauri o Cargo, entonces la compilación deberá detenerse. **Comprobación:** En una copia de prueba, compara un tag con cada manifiesto y provoca una discrepancia por vez.
- `B10` La caché deberá excluir los artefactos propios de Astro-beat y distinguir cambios de compilador y dependencias sin invalidarse por la versión de la aplicación. **Comprobación:** Compara las claves al cambiar solo la versión, después el compilador y después una dependencia. Inspecciona la caché guardada.
- `B11` El actualizador deberá consultar GitHub solo a petición del usuario y descargar el paquete solo con su consentimiento. **Comprobación:** Abre Mis temas, busca actualizaciones y cancela. Revisa cuándo se inicia cada petición.
- `B12` El instalador deberá aceptar solo versiones posteriores para Windows x64 del repositorio del proyecto. Antes de extraer deberá verificar el SHA-256 en la edición personal o exigir una firma válida si integra clave pública. **Comprobación:** Prueba una versión anterior, una suma incorrecta y una firma inválida en el modo que la exige. Comprueba que se rechacen antes de extraer.
- `B13` El instalador deberá esperar a que terminen las escrituras y se cierre la aplicación antes de sustituir únicamente el ejecutable, las licencias y las instrucciones. **Comprobación:** Mantén abierta la aplicación mientras termina una escritura. Compara los archivos tras el cierre y la sustitución.
- `B14` Si faltan permisos de escritura o falla la verificación, entonces el instalador deberá mantener intactos los archivos de la instalación. **Comprobación:** Simula una carpeta sin permiso de escritura y un paquete dañado en pruebas separadas. Compara la instalación antes y después.
- `B15` El sistema deberá conservar los MIDI personales y los dos JSON durante la reinstalación, actualización y desinstalación. **Comprobación:** Compara los MIDI y ambos JSON después de cada operación en una cuenta de prueba.
- `B16` El sistema deberá generar una suma SHA-256 independiente para el instalador sin cambiar el manifiesto del ZIP que leen las betas anteriores. **Comprobación:** Calcula las sumas del instalador y del ZIP. Comprueba que el manifiesto del ZIP conserve su formato.
