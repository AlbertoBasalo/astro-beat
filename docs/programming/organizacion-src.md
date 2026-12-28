# Organización de src

[main.ts](../../src/main.ts) inicia la aplicación y conecta la biblioteca con la ventana. En `app/` se coordinan la [apertura](../../src/app/opening.ts), el [guardado](../../src/app/songs.ts) y el [paso al editor o a la práctica](../../src/app/workspace.ts).

Cada carpeta de `features/` agrupa una funcionalidad. Puede usar módulos propios y de `shared/`. Cuando intervienen varias funcionalidades, `app/` conecta sus operaciones mediante parámetros y funciones.

En `shared/` se comparten el lector MIDI, el audio, el almacenamiento y los datos de los temas. Estos módulos son independientes de `app/` y de `features/`.

## Mapa de módulos

| Si quieres cambiar… | Empieza por… |
| --- | --- |
| Las filas de la biblioteca o el filtro | [Filas](../../src/features/library/rows.ts) y [búsqueda](../../src/features/library/search.ts) |
| La ficha de un tema o la migración | [Colección](../../src/app/collection.ts), [repertorio](../../src/features/repertoire/repertoire.ts) y [migración](../../src/features/repertoire/migration.ts) |
| La guía visual o los controles de práctica | [Guía](../../src/features/practice/guide.ts) y [sesión](../../src/features/practice/session.ts) |
| La mezcla y la preescucha del editor | [Edición](../../src/features/editor/editing.ts) y [preescucha](../../src/features/editor/preview.ts) |
| La consulta de versiones | [Actualizaciones](../../src/features/updates/updates.ts) |
| La lectura de notas o la reproducción | [MIDI](../../src/shared/midi/midi.ts) y [audio](../../src/shared/audio/playback.ts) |
| Los datos de un tema | [Catálogo](../../src/shared/songs/catalog.ts), [nombres](../../src/shared/songs/names.ts), [ajustes](../../src/shared/songs/settings.ts) y [selección de pista](../../src/shared/songs/tracks.ts) |
| El acceso a los archivos | [Biblioteca local](../../src/shared/storage/files.ts) y [carpetas de Mi repertorio](../../src/shared/storage/disk.ts) |

## Recorrido y pruebas

Consulta el [recorrido de un tema](architecture.diagram.md#cómo-se-abre-un-tema) y el [índice de escenarios y pruebas](../product/features/README.md) para seguir un cambio de principio a fin.
