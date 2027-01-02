# Astro-beat — Programación

> Este documento explica con qué está hecho Astro-beat, qué hace cada parte y qué no se puede romper. Es la sección Programación de [AGENTS](../AGENTS.md#programación).

## Tecnologías

- **Interfaz:** TypeScript sin framework, porque la lógica se prueba sin abrir la ventana. Bun ejecuta las pruebas y Vite compila.
- **Escritorio:** Tauri 2, Rust y WebView2, porque la misma interfaz web funciona en Windows, con acceso a archivos y actualizaciones.
- **Audio:** WebAudio TinySynth, porque reproduce los instrumentos MIDI sin conexión.
- **Controles:** HTML y Blades CSS, con el [sistema de diseño](product/DESIGN.md). La guía usa Canvas 2D.

| Orden | Para qué |
| --- | --- |
| `bun run dev` | Iniciar Vite. Abre [la interfaz](http://127.0.0.1:1420/) en el navegador |
| `bun start` | Abrir la aplicación de escritorio. Necesita los [requisitos de Tauri 2](https://v2.tauri.app/start/prerequisites/) |
| `bun run format` | Dar formato al código, los scripts, las pruebas y la configuración |
| `bun lint --max-warnings=0 src` | Analizar solo `src/` |
| `bun run check` | Comprobar formato, análisis estático y tipos |
| `bun run verify` | Ejecutar `check` y después las pruebas |
| `bun run build` y `bun run build:desktop` | Compilar la interfaz y el ejecutable |

## Arquitectura

Los [diagramas](programming/diagramas.md) muestran la compilación, el acceso a los archivos y la apertura de un tema.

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
| El [mezclador](product/features/F0011.mezclador.feature) | [Pantalla](../src/features/editor/editor.ts), [línea de tiempo](../src/features/editor/timeline.ts), [edición](../src/features/editor/editing.ts) y [preescucha](../src/features/editor/preview.ts) |
| La consulta de versiones | [Actualizaciones](../src/features/updates/updates.ts) |
| La lectura de notas o la reproducción | [MIDI](../src/shared/midi/midi.ts) y [audio](../src/shared/audio/playback.ts) |
| Los datos de un tema | [Catálogo](../src/shared/songs/catalog.ts), [nombres](../src/shared/songs/names.ts), [ajustes](../src/shared/songs/settings.ts) y [selección de pista](../src/shared/songs/tracks.ts) |
| El acceso a los archivos | [Biblioteca local](../src/shared/storage/files.ts) y [carpetas de Mi repertorio](../src/shared/storage/disk.ts) |

### Reglas de las partes

- **Reloj:** la guía y el audio calculan su posición con el tiempo transcurrido, para evitar retrasos si se pierde un fotograma. La velocidad no cambia la afinación.
- **Lector MIDI:** admite los formatos SMF 0 y 1 con división por pulsos por negra. En el formato 0 presenta una pista por canal. El archivo original no se modifica.
- **Notas:** el inicio y la duración deben ser finitos. El inicio debe ser cero o positivo, la duración positiva y la altura un entero entre 0 y 127.
- **Notas solapadas:** en pistas recomendadas, la guía recorta solapamientos de hasta 70 ms si la nota siguiente empieza y termina después. En las pistas añadidas manualmente conserva los solapamientos. El audio conserva las duraciones originales.
- **Recomendación de pistas:** descarta pistas vacías o inválidas, percusión, efectos, ataques simultáneos, notas contenidas, reataques ambiguos y solapamientos superiores a 70 ms. Ordena por rapidez, saltos y extensión, y deja al final los fragmentos de menos de cuatro notas.
- **Editor:** usa el mismo lector y motor de audio que la práctica. El botón Solo afecta únicamente a la preescucha. Las exclusiones afectan a la preescucha, a la copia exportada y al MIDI de la versión guardada. No se guardan en la mezcla del original.
- **Exportación:** aplica el volumen a la intensidad de las notas y conserva el tempo. En el formato 0 excluye canales y en el formato 1 excluye pistas.
- **Biblioteca y repertorio:** consulta el [catálogo, los archivos y los ajustes](programming/biblioteca.md).
- **Actualizador:** compara la versión instalada con hasta cien publicaciones de GitHub. El [puente de Rust](../src-tauri/src/updates.rs) vuelve a comprobar el canal y la versión en compilaciones de distribución x64. El script verifica el paquete, espera a que se cierre la aplicación, reemplaza solo sus cinco archivos y usa una copia para restaurarlos si falla la sustitución.
- **Caché de Cargo:** depende del compilador, la plataforma y los manifiestos. Solo `main` la guarda.

### Decisiones

- `ADR 1` La interfaz compilada se carga en WebView2 con Tauri, porque la práctica debe funcionar en Windows sin servidor. Rust limita el acceso a las funciones nativas.
- `ADR 2` En la biblioteca de 0.1.0, los MIDI y los JSON están junto al ejecutable en una carpeta con permiso de escritura, porque el usuario puede trasladarlos con la aplicación. El instalador trabaja por usuario y separa sus archivos de los personales. En el navegador se usa OPFS.
- `ADR 3` El instalador y la edición portátil se actualizan con el mismo ZIP. La edición personal comprueba el nombre y el SHA-256 del manifiesto para evitar gestionar claves. Con clave pública, el [script](../scripts/update.ps1) verifica la firma del par versión y SHA-256 en lugar de consultar el manifiesto.
- `ADR 4` Mi repertorio vive en una carpeta que elige el usuario, con un JSON por tema y un MIDI completo por versión, porque así se limitan los conflictos y cada versión se abre sola. Las referencias son relativas a la carpeta. Cada equipo guarda su propia ruta y sus preferencias. La sincronización es opcional y externa. Para practicar sin red, los archivos deben estar disponibles en el dispositivo.
- `ADR 5` La apertura y la edición usan [dos adaptadores](../src/app/songs.ts), porque la biblioteca anterior identifica un MIDI por su ruta y Mi repertorio por tema, arreglo y versión opcional. Así cada formato conserva su fecha de último uso. Las escrituras de práctica pasan por una cola que la aplicación espera antes de actualizarse.
- `ADR 6` El código se organiza por funcionalidades, porque la práctica y el editor comparten reglas y trabajan con los dos formatos de biblioteca. Empieza en la funcionalidad que usa el código, y llévalo a `shared/` cuando varias lo necesiten.
- `ADR 7` GitHub Actions crea el tag y publica la versión en una sola ejecución manual, porque así basta con indicar el número. Compilación y publicación van juntas porque un tag creado con el `GITHUB_TOKEN` no inicia otra ejecución. Enviar un tag a mano ya no publica.

### Pruebas

- **Lector y motor:** pruébalos sin abrir la ventana. Usa las herramientas de Bun cuando cubran el caso.
- **Casos del MIDI:** archivos inválidos, solapamientos, cambios de tempo y selección de pista.
- **Casos de la práctica:** relación entre nota y tecla, pausa, reinicio y velocidades extremas.

## Requisitos

Las [Features](product/features/) describen el comportamiento. Estos límites afectan a todo el sistema y usan las palabras clave de EARS en inglés:

- `B1` La aplicación SHALL permitir el uso de la biblioteca local y la práctica sin conexión a Internet. **Comprobación:** Abre un tema guardado y practica sin red.
- `B2` La aplicación SHALL mantener los controles accesibles por tacto y teclado, con nombre accesible y foco visible. **Comprobación:** Recorre la biblioteca, el mezclador y la práctica con Tab y por tacto. Revisa el foco y los nombres accesibles.
- `B3` IF falla la lectura de un archivo de configuración o historial THEN la aplicación SHALL impedir su sobrescritura durante esa ejecución. **Comprobación:** Daña una copia de cada JSON en una biblioteca de prueba. Compara los archivos antes y después de cerrar la aplicación.
- `B4` El paquete SHALL funcionar en Windows x64 con WebView2 sin instalar el entorno de desarrollo. **Comprobación:** Abre el ZIP extraído en Windows x64 con WebView2 y sin herramientas de desarrollo.
- `B5` El cálculo de cadencia SHALL excluir los intervalos en pausa de las rachas bajo 55 fps. **Comprobación:** Intercala una pausa entre dos rachas bajo 55 fps. Comprueba que se midan por separado.
- `B6` Antes de publicar la versión estable, la validación SHALL documentar sincronía, fps y racha máxima bajo 55 fps al 70 % y al 100 % en una Surface a 60 Hz. **Comprobación:** Registra ambas velocidades con la [prueba en Surface](process/surface.md).
- `B7` El empaquetado SHALL verificar cada archivo frente al original y conservar las rutas relativas de los MIDI seleccionados. **Comprobación:** Compara las rutas y el contenido de los MIDI del paquete con los originales.
- `B8` La distribución beta SHALL incluir el ejecutable, la guía, las licencias y solo `midi/canon-3.astro-beat.mid` como tema. El SHA-256 del ZIP SHALL coincidir con el de `SHA256SUMS.txt`. **Comprobación:** Revisa el contenido del ZIP y compara su suma con el manifiesto.
- `B9` IF la versión pedida difiere de cualquiera de los manifiestos de Bun, Tauri o Cargo, ya tiene tag, no consta en el historial o no se lanza desde `main` THEN la publicación SHALL detenerse antes de compilar. **Comprobación:** En una copia de prueba, provoca una discrepancia por vez. Lanza el flujo con un número desde otra rama.
- `B10` La caché SHALL excluir los artefactos propios de Astro-beat y distinguir cambios de compilador y dependencias sin invalidarse por la versión de la aplicación. **Comprobación:** Compara las claves al cambiar solo la versión, después el compilador y después una dependencia. Inspecciona la caché guardada.
- `B11` El actualizador SHALL consultar GitHub solo a petición del usuario y descargar el paquete solo con su consentimiento. **Comprobación:** Abre Mi repertorio, busca actualizaciones y cancela. Revisa cuándo se inicia cada petición.
- `B12` El actualizador SHALL aceptar solo versiones posteriores para Windows x64 del repositorio del proyecto. Antes de extraer SHALL verificar el SHA-256 en la edición personal o exigir una firma válida si integra clave pública. **Comprobación:** Prueba una versión anterior, una suma incorrecta y una firma inválida en el modo que la exige. Comprueba que se rechacen antes de extraer.
- `B13` El actualizador SHALL esperar a que terminen las escrituras y se cierre la aplicación antes de sustituir únicamente el ejecutable, las licencias y las instrucciones. **Comprobación:** Mantén abierta la aplicación mientras termina una escritura. Compara los archivos tras el cierre y la sustitución.
- `B14` IF faltan permisos de escritura o falla la verificación THEN el actualizador SHALL mantener intactos los archivos de la instalación. **Comprobación:** Simula una carpeta sin permiso de escritura y un paquete dañado en pruebas separadas. Compara la instalación antes y después.
- `B15` El sistema SHALL conservar los MIDI personales y los dos JSON durante la reinstalación, actualización y desinstalación. **Comprobación:** Compara los MIDI y ambos JSON después de cada operación en una cuenta de prueba.
- `B16` El sistema SHALL generar una suma SHA-256 independiente para el instalador sin cambiar el manifiesto del ZIP que leen las betas anteriores. **Comprobación:** Calcula las sumas del instalador y del ZIP. Comprueba que el manifiesto del ZIP conserve su formato.
