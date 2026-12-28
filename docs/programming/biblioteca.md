# Biblioteca de temas

La [apertura](../../src/app/opening.ts) usa un [contrato común](../../src/app/songs.ts) para la biblioteca de 0.1.0 y [Mi repertorio](../product/repertorio.md). El nombre visible es independiente de la ruta o los identificadores. La ficha pasa los bytes y las pistas a la apertura en curso. Las copias se verifican por separado. La [migración](../../src/features/repertoire/migration.ts) prepara la vista previa sin escribir y aplica las decisiones al copiar. El [adaptador de disco](../../src/shared/storage/disk.ts) concentra las órdenes del puente y la [clasificación de errores](../../src/shared/storage/storage-error.ts).

## Catálogo y descargas

El [buscador](../../src/features/library/search.ts) combina los nombres locales con el [repertorio](../../repertorio.json) incluido al compilar o con el repertorio portátil validado al abrir Astro-beat en Windows. Cada entrada identifica su archivo, título, artista, estado (`status`), URL de descarga y página de origen. El filtro local muestra todos los estados. Distingue los borradores (`draft`), los temas activos (`active`), los pendientes de revisión (`failed`) y los que carecen de pistas compatibles (`incompatible`). Reconoce los nombres de archivo del catálogo, de origen y alternativos. El lector valida el MIDI antes de guardarlo. Solo una pista compatible permite iniciar la práctica.

Para MIDI-Karaoke, el servidor de desarrollo admite las URL del catálogo integrado. El puente de Windows admite también los archivos MIDI del catálogo portátil con identificador hexadecimal de ocho cifras. BitMidi admite descargas directas. Se rechazan las redirecciones.

## Archivos locales

La [biblioteca](../../src/features/library/library.ts) lee los archivos `.mid` del primer nivel de `midi/`.
Actualiza la lista al abrir la ventana, recuperar el foco o volver de la práctica.
Al importar, copia el archivo. Si el mismo nombre identifica otro contenido, añade un sufijo numérico.

En Windows, [files.ts](../../src/shared/storage/files.ts) usa el plugin oficial de Tauri con [permisos limitados](../../src-tauri/capabilities/portable.json).
En Windows, [Mi repertorio](../product/repertorio.md) guarda un JSON por tema. El [puente nativo](../../src-tauri/src/repertoire.rs) limita las operaciones a las carpetas seleccionadas, comprueba los datos temporales y detecta cambios antes de sustituir cada documento. La ruta activa y las preferencias de equipo se conservan junto al ejecutable. Sin carpeta elegida se usa el formato anterior. El [instalador NSIS](../../src-tauri/installer.json) usa la cuenta actual. El [paso posterior a la instalación](../../src-tauri/installer.nsh) copia el canon a `midi/` solo si falta. El desinstalador gestiona la copia de `samples/` y deja intactos `midi/`, `temas.json` y `config.json`. Ambas ediciones se actualizan con el ZIP. En el navegador usa la carpeta `portable` de OPFS.

## Preferencias e historial

- `config.json` guarda la velocidad inicial, el sonido y el modo de escucha.
- `temas.json` guarda la ruta relativa, el último uso, la pista, la velocidad y la mezcla opcional de cada tema. Cada posición de la mezcla conserva el volumen, el silencio y la inclusión en el selector de práctica. Si falta esta preferencia, se incluyen todas las pistas compatibles.
- La velocidad del tema tiene prioridad sobre la general. Si falta el historial, [recents.ts](../../src/features/library/recents.ts) intenta recuperar el anterior.

Serializa las escrituras. Sustituye cada JSON mediante un archivo temporal.
Aplica B3 por separado a cada archivo.
