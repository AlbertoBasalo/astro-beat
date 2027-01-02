# Del escenario a la prueba

Abre la característica y busca la etiqueta `@SC` con sus cuatro cifras. La última columna indica qué pruebas consultar y qué parte conviene comprobar en la aplicación. Una prueba de una función puede cubrir solo una parte del escenario.

## Biblioteca, práctica y Surface

| Característica | Escenarios | Código principal | Comprobación |
| --- | --- | --- | --- |
| [F0001 Biblioteca](F0001.abrir-midi.feature) | SC0001–SC0003, SC0005, SC0007–SC0009, SC0021, SC0036 | [Biblioteca](../../../src/features/library/library.ts) | [Lectura MIDI](../../../tests/midi.test.ts) y [recientes](../../../tests/recents.test.ts). Vuelve a abrir un tema y revisa sus ajustes. |
| [F0002 Práctica](F0002.practica.feature) | SC0010–SC0016, SC0022–SC0023, SC0039 | [Sesión](../../../src/features/practice/session.ts) | [Reproducción](../../../tests/player.test.ts), [mezcla](../../../tests/mix.test.ts) e [indicadores](../../../tests/indicators.test.ts). Compara la guía con el sonido. |
| [F0003 Surface](F0003.surface.feature) | SC0017–SC0018 | [Cadencia](../../../src/features/practice/cadence.ts) | Ejecuta las [pruebas de cadencia](../../../tests/cadence.test.ts) y mide el rendimiento [en Surface](../../process/surface.md). |

## Distribución, ventana y buscador

| Característica | Escenarios | Código principal | Comprobación |
| --- | --- | --- | --- |
| [F0004 Actualización](F0004.actualizacion.feature) | SC0024–SC0029 | [Consulta de versiones](../../../src/features/updates/updates.ts) y [actualizador](../../../scripts/update.ps1) | Comprueba la [selección de versión](../../../tests/updates.test.ts) y la [sustitución de archivos](../../../tests/update.ps1) en una carpeta de prueba. |
| [F0005 Publicación](F0005.publicacion.feature) | SC0020 | [Flujo de publicación](../../../.github/workflows/release.yml) | Las pruebas de [caché](../../../tests/cargo-cache.test.ts) y [notas](../../../tests/notes.test.ts) solo cubren la preparación. Revisa la versión publicada según la [distribución](../../process/distribucion.md#release-portátil-en-windows). |
| [F0006 Título](F0006.titulo.feature) | SC0030 | [Ventana](../../../src/app/workspace.ts) | Revisa el [título inicial](../../../tests/desktop.test.ts) y el [nombre del tema](../../../tests/recents.test.ts). Comprueba el título al volver a Mi repertorio. |
| [F0007 Buscador](F0007.buscador.feature) | SC0031–SC0035, SC0046–SC0047 | [Buscador](../../../src/features/library/search.ts) | Revisa los [filtros](../../../tests/search.test.ts) y abre un resultado desde Mi repertorio. |
| [F0008 Instalación](F0008.instalacion.feature) | SC0037–SC0038 | [Empaquetado](../../../scripts/portable.ps1) | Usa una cuenta de prueba de Windows. Comprueba los accesos directos y la conservación de la biblioteca. |

## Edición y repertorio

| Característica | Escenarios | Código principal | Comprobación |
| --- | --- | --- | --- |
| [F0009 Editor](F0009.editor.feature) | SC0041–SC0045, SC0048 y SC0051 | [Editor](../../../src/features/editor/editor.ts) | Revisa las pruebas del [editor](../../../tests/editor.test.ts) y la [línea de tiempo](../../../tests/timeline.test.ts). Guarda una mezcla y vuelve a abrir el tema. |
| [F0010 Repertorio](F0010.repertorio.feature) | SC0054–SC0063 | [Repertorio](../../../src/features/repertoire/repertoire.ts) y [ventana](../../../src/app/collection.ts) | [Pruebas con carpetas temporales](../../../tests/repertoire.test.ts). Revisa la migración y el guardado de versiones desde el mezclador según el [formato](../repertorio.md). |
| [F0011 Mezclador](F0011.mezclador.feature) | SC0040, SC0049–SC0050, SC0052–SC0053 | [Preescucha](../../../src/features/editor/preview.ts) y [mesa](../../../src/features/editor/editor.ts) | Revisa las pruebas de [línea de tiempo](../../../tests/timeline.test.ts) y [editor](../../../tests/editor.test.ts). Comprueba la escucha, el volumen y el foco al salir. |
