# Astro-beat — Guía de escenarios

El [Brief](../product.brief.md#comportamiento) define el alcance. Cada archivo `.feature` describe el resultado que debe observar el usuario. Consulta el [Blueprint](../../programming/programming.blueprint.md#arquitectura) para seguir el recorrido de los datos.

## Del escenario a la prueba

Abre la característica y busca la etiqueta `@SC` con sus cuatro cifras. La última columna indica qué pruebas consultar y qué parte conviene comprobar en la aplicación. Una prueba de una función puede cubrir solo una parte del escenario.

| Característica | Escenarios | Código principal | Comprobación |
| --- | --- | --- | --- |
| [F0001 Biblioteca](F0001.abrir-midi.feature) | SC0001–SC0003, SC0005, SC0007–SC0009, SC0021, SC0036 | [Biblioteca](../../../src/features/library/library.ts) | [Lectura MIDI](../../../tests/midi.test.ts) y [recientes](../../../tests/recents.test.ts). Vuelve a abrir un tema y revisa sus ajustes. |
| [F0002 Práctica](F0002.practica.feature) | SC0010–SC0016, SC0022–SC0023, SC0039 | [Sesión](../../../src/features/practice/session.ts) | [Reproducción](../../../tests/player.test.ts), [mezcla](../../../tests/mix.test.ts) e [indicadores](../../../tests/indicators.test.ts). Compara la guía con el sonido. |
| [F0003 Surface](F0003.surface.feature) | SC0017–SC0018 | [Cadencia](../../../src/features/practice/cadence.ts) | Ejecuta las [pruebas de cadencia](../../../tests/cadence.test.ts) y mide el rendimiento [en Surface](../../process/PRUEBA.txt). |
| [F0004 Actualización](F0004.actualizacion.feature) | SC0024–SC0029 | [Consulta de versiones](../../../src/features/updates/updates.ts) y [actualizador](../../../scripts/update.ps1) | Comprueba la [selección de versión](../../../tests/updates.test.ts) y la [sustitución de archivos](../../../tests/update.ps1) en una carpeta de prueba. |
| [F0005 Publicación](F0005.publicacion.feature) | SC0020 | [Flujo de publicación](../../../.github/workflows/release.yml) | La [prueba de caché](../../../tests/cargo-cache.test.ts) solo cubre la preparación. Revisa los archivos del borrador según el [Playbook](../../process/process.playbook.md#release-portátil-en-windows). |
| [F0006 Título](F0006.titulo.feature) | SC0030 | [Ventana](../../../src/main.ts) | Revisa el [título inicial](../../../tests/desktop.test.ts) y el [nombre del tema](../../../tests/recents.test.ts). Comprueba el título al volver a Mi repertorio. |
| [F0007 Buscador](F0007.buscador.feature) | SC0031–SC0035, SC0046–SC0047 | [Buscador](../../../src/features/library/search.ts) | Revisa los [filtros](../../../tests/search.test.ts) y abre un resultado desde Mi repertorio. |
| [F0008 Instalación](F0008.instalacion.feature) | SC0037–SC0038 | [Empaquetado](../../../scripts/portable.ps1) | Usa una cuenta de prueba de Windows. Comprueba los accesos directos y la conservación de la biblioteca. |
| [F0009 Editor](F0009.editor.feature) | SC0040–SC0045, SC0048–SC0053 | [Editor](../../../src/features/editor/editor.ts) | Revisa las pruebas del [editor](../../../tests/editor.test.ts) y la [línea de tiempo](../../../tests/timeline.test.ts). Guarda una mezcla y vuelve a abrir el tema. |
| [F0010 Repertorio](F0010.repertorio.feature) | SC0054–SC0063 | [Repertorio](../../../src/features/repertoire/repertoire.ts) y [ventana](../../../src/features/library/collection.ts) | [Pruebas con carpetas temporales](../../../tests/repertoire.test.ts). Revisar la migración y el guardado desde Studio según el [formato](../repertorio.md). |

## Ejemplo de verificación de SC0030

1. Desde la raíz, ejecuta `bun test tests/desktop.test.ts tests/recents.test.ts`.
2. Ejecuta `bun start`. En una biblioteca de prueba, abre cada archivo de la tabla de ejemplos de [SC0030](F0006.titulo.feature).
3. Compara el título de la ventana con el de la fila correspondiente. Vuelve a **Mi repertorio** después de cada ejemplo y comprueba que el título vuelve a ser **Astro-beat**.

Para localizar otras pruebas con una referencia explícita, ejecuta `git grep -n SC0030 -- tests` con el ID que te interese. Algunas pruebas se identifican solo por la función que comprueban. Sigue el [Playbook](../../process/process.playbook.md#verificar) para cerrar el cambio.
