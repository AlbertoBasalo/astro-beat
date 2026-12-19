# Astro-beat — Playbook

> Flujo de trabajo para definir, implementar y verificar cambios en Astro-beat.

## Documentación

Consultar el [catálogo de AIDDbook](https://aiddlabs.github.io/AIDDbook/AIDD-Catalog.html) para elegir el tipo y la ruta. Adaptar las [plantillas v0.9.5](https://github.com/AIDDlabs/AIDDbook/tree/v0.9.5/examples/templates) al español. En proyectos existentes, presentar el plan y acordar la integración antes de fusionar plantillas. Conservar las decisiones locales.

Usar un título principal y una frase de propósito en cita. Si un documento supera las 100 líneas, dividirlo por temas y enlazar las partes. Los logs diarios y el historial de versiones pueden ser más largos.

## Inicio de sesión

Leer las [notas de sesión](session.notes.txt), consultar el [Brief](../product/product.brief.md) y el [Blueprint](../programming/programming.blueprint.md) según afecte al trabajo y ejecutar `git status --short` cuando el directorio esté bajo Git.

## Rutas de cambio

Usar **Spec-first** como ruta habitual. Usar **Spec-less** para cambios pequeños o arreglos por vibe coding. Seguir la ruta que indique el usuario cuando la especifique para un cambio.

- **Spec-first**. Antes de implementar, redactar una Spec temporal con el problema, la solución y la verificación. Archivar la Spec en `docs/programming/specs/archive/` al cerrar el cambio. Guardar los escenarios de aceptación en archivos `.feature` bajo `docs/product/features/` y actualizarlos cuando evolucione el comportamiento que describen.
- **Spec-less**. Acordar el resultado y verificarlo directamente. Registrar los avances tanto en las notas de sesión como en el log diario. Actualizar los archivos `.feature` afectados si el cambio modifica un comportamiento que ya describen.
- **Spec-anchored**. Cuando el usuario elija esta ruta, abrir una [Request](https://github.com/AIDDlabs/AIDDbook/blob/v0.9.5/examples/templates/docs/process/requests/id.slug.request.md) en `docs/process/requests/`. Crear o actualizar las Specs vivas necesarias. Registrar el resultado y archivar la Request al cierre en `requests/archive/`. Mantener las Specs vigentes en su ubicación.

En todas las rutas, conservar las [Features](../product/features/) aplicables. Antes de asignar el siguiente ID de cada tipo, consultar también los archivos históricos. Relacionar Requests y [Specs](../programming/specs/) mediante `related` y usar etiquetas en Gherkin. Comprobar los IDs y enlaces afectados antes del commit.

## Flujo de Git

Guardar cada avance coherente en un commit local con un mensaje descriptivo en español. Revisar git status y el diff antes de confirmar, incluir solo los archivos del avance y comprobar el estado final. Registrar las verificaciones y los pendientes antes de cerrar la sesión. Publicar en remoto solo cuando se solicite.

## Verificación y publicación

1. En cambios de documentación, comprobar que los enlaces locales resuelven y que el Brief, el Blueprint y este Playbook son coherentes entre sí.
2. Cuando haya código, ejecutar `bun run verify` (`bun check` y `bun test`). Para cambios en la ventana, verificar el comportamiento visible en escritorio.
3. Para una versión distribuible, probar el arranque en una Surface con Windows en horizontal. Abrir un `.mid` local con varias pistas, elegir la melodía y comprobar por tacto la reproducción, la pausa, el reinicio y la velocidad al 25 % y al 100 %. Seguir las notas en un teclado físico. Si se incluye audio, comprobar su sincronía con la guía visual.
4. Medir la cadencia de la animación durante una sesión en la Surface a 25 % y 100 %. En una pantalla configurada a 60 Hz, comprobar si se mantiene cerca de 60 fps (unos 16,7 ms por fotograma) y registrar las caídas sostenidas.
5. Registrar resultados y pendientes. Mientras siga abierto [I0001](../../ISSUELOG.md), marcar las pruebas al 25 % como bloqueadas. Registrar por separado las mediciones a otras velocidades.

## Release portátil en Windows

Con el [entorno de desarrollo](../../README.md#primeros-pasos) preparado, cierra la copia de Astro-beat que esté ejecutándose desde la carpeta de compilación. Desde la raíz ejecuta un único comando.

```powershell
bun run release
```

El [script](../../scripts/portable.ps1) comprueba que las versiones de package.json y tauri.conf.json coinciden, ejecuta las pruebas y compila con Tauri. La compilación incluye la comprobación de tipos y Vite. El script compara el SHA-256 de cada archivo comprimido con su original antes de reemplazar el ZIP anterior. Usa el resultado solo cuando termine correctamente y muestre la ruta y la huella del paquete.

1. Recoge `src-tauri/target/release/Astro-beat-<versión>-portable.zip`. Incluye el ejecutable, la licencia de Audiowide, [PRUEBA.txt](PRUEBA.txt) y todos los archivos .mid de [midi/](../../midi/), respetando las subcarpetas.
2. Extrae el ZIP en el equipo de destino y sigue la guía. Usa Orbita.mid para medir la cadencia y oxygene-4.mid para probar varias pistas. S0001 contiene casos de validación con errores intencionados.
3. Anota versión, arquitectura, SHA-256 y resultados en el log. El comando prepara el paquete local. Antes de compartirlo públicamente, revisa los permisos de distribución de los MIDI incluidos y completa la verificación en Surface.

## Registros de sesión

Actualizar las [notas de sesión](session.notes.txt) durante el trabajo y al cerrar la sesión.

- Añadir cada acción a NEXT en cuanto se conozca.
- Si el usuario no indica la siguiente acción, elegir la primera fuente aplicable en este orden. Primero, el trabajo pendiente de la sesión. Después, una Request o incidencia abierta. Por último, el primer elemento de [Ahora](../../ROADMAP.md#ahora).
- Al cerrar, pasar lo completado de NEXT a LAST. Actualizar BLOCK con los bloqueos o «Ninguno» y conservar hasta dos preguntas abiertas en QUESTION.

Registrar acciones y comprobaciones en [logs](logs/) por fecha local, en orden cronológico. Usar `YYYY-MM-DD.log` y empezar cada entrada con la hora local. Usar INFO para avances y comprobaciones correctas, WARN para publicaciones y ERROR para fallos o hallazgos de revisión.

Mantener solo incidencias abiertas en el [registro de incidencias](../../ISSUELOG.md). Cada hallazgo lleva una fila en el índice enlazada a su sección. Registrar el ID, la fecha y hora locales de detección (`YYYY-MM-DD HH:MM`), el tipo (`functional` o `implementation`), las referencias aplicables, lo observado, lo esperado y la causa si se conoce. Avanzar el siguiente ID sin reutilizar números.

Tras verificar la corrección, anotar el ID, la solución y las comprobaciones en el log diario. Después, retirar la fila y la sección de la incidencia.

Al publicar una versión, resumir los cambios para el usuario en `CHANGELOG.md` según la [plantilla](https://github.com/AIDDlabs/AIDDbook/blob/v0.9.5/examples/templates/CHANGELOG.md).
