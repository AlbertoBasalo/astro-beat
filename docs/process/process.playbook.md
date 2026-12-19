# Astro-beat — Playbook

> Flujo de trabajo para definir, implementar y verificar cambios en Astro-beat.

## Objetivos

Dejar constancia del motivo de cada cambio, de su resultado y de cómo comprobarlo. La sesión siguiente debe poder continuar desde NEXT sin reconstruir el trabajo a partir de los commits.

## Documentación

Redactar los documentos fundacionales en español. Crear solo los documentos necesarios y enlazarlos desde el documento fundacional correspondiente.

Antes de añadir un documento, consultar el [catálogo de AIDDbook](https://aiddlabs.github.io/AIDDbook/AIDD-Catalog.html) para elegir el tipo y la ruta. Adaptar las [plantillas v0.9.7](https://github.com/AIDDlabs/AIDDbook/tree/v0.9.7/examples/templates) al español. En proyectos existentes, presentar el plan y acordar la integración antes de fusionar plantillas. Conservar las decisiones locales.

Usar un título principal y una frase de propósito en cita. Si un documento supera las 100 líneas, dividirlo por temas y enlazar las partes. Los logs diarios y el historial de versiones pueden ser más largos.

## Inicio de sesión

Leer las [notas de sesión](session.notes.txt), consultar el [Brief](../product/product.brief.md) y el [Blueprint](../programming/programming.blueprint.md) según afecte al trabajo y ejecutar `git status --short` cuando el directorio esté bajo Git.

## Rutas de cambio

Aplicar el [modelo de cambios](https://github.com/AIDDlabs/AIDDbook/blob/v0.9.7/docs/aiddbot/change-model.md). Seguir la ruta que indique el usuario. En su defecto, usar **Spec-first**, salvo para cambios pequeños o arreglos por vibe coding, que siguen **Spec-less**.

- **Spec-first**. Antes de implementar, redactar una Spec temporal con el problema, la solución y la verificación. Tras verificar el resultado, archivar la Spec en `docs/programming/specs/archive/` al cerrar el cambio. Para una ampliación posterior, crear otra Spec y conservar la archivada como evidencia histórica. Guardar los escenarios de aceptación en archivos `.feature` bajo `docs/product/features/` y actualizarlos cuando evolucione el comportamiento que describen.
- **Spec-less**. Acordar el resultado y verificarlo directamente. Registrar los avances tanto en las notas de sesión como en el log diario. Actualizar los archivos `.feature` afectados si el cambio modifica un comportamiento que ya describen.
- **Spec-anchored**. Cuando el usuario elija esta ruta, abrir una [Request](https://github.com/AIDDlabs/AIDDbook/blob/v0.9.7/examples/templates/docs/process/requests/id.slug.request.md) en `docs/process/requests/`. Actualizar las Specs vivas afectadas antes del código. Crear una nueva por función independiente. Si solo cambia la implementación, comprobar que sigue cumpliendo las vigentes. Registrar el resultado y archivar la Request al cierre en `requests/archive/`. Mantener las Specs vigentes en su ubicación.

En todas las rutas, conservar las [Features](../product/features/) aplicables. Antes de asignar el siguiente ID de cada tipo, consultar también los archivos históricos. Relacionar Requests y [Specs](../programming/specs/) mediante `related` y usar etiquetas en Gherkin. Comprobar los IDs y enlaces afectados antes del commit.

### Trazabilidad y cierre

- Asignar un ID estable a cada escenario, incluso si cambia de archivo. Usar como máximo una Spec principal por Feature. Buscar `rg '@S0003R3\b' docs/product/features` para localizar los escenarios de ese requisito. Dentro de S0003 basta con R3.
- Numerar los requisitos de R1 a R9 por Spec. Antes del décimo, dividir la Spec por función.
- En Requests y Specs, usar `draft` durante la definición, `active` durante el trabajo y la verificación, `done` tras comprobar el resultado o `failed` si se abandona sin conseguirlo. Una comprobación pendiente mantiene el cambio activo.
- Registrar en el log diario las comprobaciones aplicables y su resultado. Conservar los escenarios y las pruebas al archivar. Si una prueba falla, revisar primero el comportamiento acordado y el historial antes de modificarla.

## Flujo de Git

Guardar cada avance coherente en un commit local con un mensaje descriptivo en español. Revisar git status y el diff antes de confirmar, incluir solo los archivos del avance y comprobar el estado final. Registrar las verificaciones y los pendientes antes de cerrar la sesión. Publicar en remoto solo cuando se solicite.

## Verificación y publicación

1. En cambios de documentación, comprobar que los enlaces locales resuelven y que el Brief, el Blueprint y este Playbook son coherentes entre sí.
2. Cuando haya código, ejecutar `bun run verify` (`bun check` y `bun test`). Para cambios en la ventana, verificar el comportamiento visible en escritorio.
3. Para una versión distribuible, probar el arranque en una Surface con Windows en horizontal. Abrir un `.mid` local con varias pistas, elegir la melodía y comprobar por tacto la reproducción, la pausa, el reinicio y la velocidad al 70 % y al 100 %. Seguir las notas en un teclado físico. Si se incluye audio, comprobar su sincronía con la guía visual.
4. Medir la cadencia de la animación durante una sesión en la Surface a 70 % y 100 %. En una pantalla configurada a 60 Hz, comprobar si se mantiene cerca de 60 fps (unos 16,7 ms por fotograma) y registrar las caídas sostenidas.
5. Registrar resultados y pendientes por separado para cada velocidad.

## Release portátil en Windows

Con el [entorno de desarrollo](../../README.md#desarrollo) preparado, cierra la copia de Astro-beat que esté ejecutándose desde la carpeta de compilación. Desde la raíz ejecuta un único comando.

```powershell
bun run release
```

El [script](../../scripts/portable.ps1) verifica las versiones, ejecuta las pruebas, compila y compara cada archivo del ZIP con su original. Genera `Astro-beat-<versión>-windows-x64.zip` y `SHA256SUMS.txt` en `src-tauri/target/release/`. Distribuye el ejecutable, las licencias, [PRUEBA.txt](PRUEBA.txt) y solo los [temas](../../README.md#temas-midi) de la lista `$samples`.

1. Ejecuta `bun run version 0.1.0` con la versión elegida. Para una preliminar usa, por ejemplo, `0.2.0-beta.1`. Revisa el [historial](../../CHANGELOG.md), las licencias y los permisos de cada MIDI. Confirma los cambios y comprueba el paquete local.
2. Con autorización, sube main y el tag anotado correspondiente, por ejemplo con `git tag -a v0.1.0 -m "Astro-beat 0.1.0"` y `git push origin v0.1.0`. El [flujo](../../.github/workflows/release.yml) rechaza versiones incoherentes, compila en Windows y adjunta el ZIP y su suma a un borrador. Los tags con sufijo generan una versión preliminar.
3. Descarga el ZIP del borrador, compara su SHA-256 con la suma adjunta y sigue la guía en Surface. Registra versión, arquitectura, suma y resultados en el log. Revisa las notas del borrador y publica manualmente tras la validación y la autorización.

## Registros de sesión

Actualizar las [notas de sesión](session.notes.txt) durante el trabajo y al cerrar la sesión.

- Añadir cada acción a NEXT en cuanto se conozca.
- Si el usuario no indica la siguiente acción, elegir la primera fuente aplicable en este orden. Primero, el trabajo pendiente de la sesión. Después, una Request o incidencia abierta. Por último, el primer elemento de [Ahora](../../ROADMAP.md#ahora).
- Al cerrar, pasar lo completado de NEXT a LAST. Actualizar BLOCK con los bloqueos o «Ninguno» y conservar hasta dos preguntas abiertas en QUESTION.

Registrar acciones y comprobaciones en [logs](logs/) por fecha local, en orden cronológico. Usar `YYYY-MM-DD.log` y empezar cada entrada con la hora local. Usar INFO para avances y comprobaciones correctas, WARN para publicaciones y ERROR para fallos o hallazgos de revisión.

Mantener solo incidencias abiertas en el [registro de incidencias](../../ISSUELOG.md). Cada hallazgo lleva una fila en el índice enlazada a su sección. Registrar el ID, la fecha y hora locales de detección (`YYYY-MM-DD HH:MM`), el tipo (`functional` o `implementation`), las referencias aplicables, lo observado, lo esperado y la causa si se conoce. Avanzar el siguiente ID sin reutilizar números.

Tras verificar la corrección, anotar el ID, la solución y las comprobaciones en el log diario. Después, retirar la fila y la sección de la incidencia.

Al publicar una versión, resumir los cambios para el usuario en el [historial](../../CHANGELOG.md) según la [plantilla](https://github.com/AIDDlabs/AIDDbook/blob/v0.9.7/examples/templates/CHANGELOG.md).
