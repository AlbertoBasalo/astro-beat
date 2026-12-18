# Astro-beat — Playbook

> Flujo de trabajo para definir, implementar y verificar cambios en Astro-beat.

## Inicio de sesión

Leer las [notas de sesión](session.notes.txt), consultar el [Brief](../product/product.brief.md) y el [Blueprint](../programming/programming.blueprint.md) según afecte al trabajo y ejecutar `git status --short` cuando el directorio esté bajo Git.

## Rutas de cambio

Usar **Spec-first** como ruta habitual. Usar **Spec-less** para cambios pequeños o arreglos por vibe coding. Seguir la ruta que indique el usuario cuando la especifique para un cambio.

- **Spec-first**. Antes de implementar, redactar una Spec temporal con el problema, la solución y la verificación. Archivar la Spec en `docs/programming/specs/archive/` al cerrar el cambio. Guardar los escenarios de aceptación en archivos `.feature` bajo `docs/product/features/` y actualizarlos cuando evolucione el comportamiento que describen.
- **Spec-less**. Acordar el resultado y verificarlo directamente. Registrar los avances tanto en las notas de sesión como en el log diario. Actualizar los archivos `.feature` afectados si el cambio modifica un comportamiento que ya describen.

Usar las [plantillas de AIDDbook](https://github.com/AIDDlabs/AIDDbook/tree/main/examples/templates) para los artefactos de la ruta elegida.

## Flujo de Git

Guardar cada avance coherente en un commit local con un mensaje descriptivo en español. Revisar git status y el diff antes de confirmar, incluir solo los archivos del avance y comprobar el estado final. Registrar las verificaciones y los pendientes antes de cerrar la sesión. Publicar en remoto solo cuando se solicite.

## Verificación y publicación

1. En cambios de documentación, comprobar que los enlaces locales resuelven y que el Brief, el Blueprint y este Playbook son coherentes entre sí.
2. Cuando haya código, ejecutar `bun check` y `bun test`. Para cambios en la ventana, verificar el comportamiento visible en escritorio.
3. Para una versión distribuible, probar el arranque en una Surface con Windows en horizontal. Abrir un `.mid` local con varias pistas, elegir la melodía y comprobar por tacto la reproducción, la pausa, el reinicio y la velocidad al 25 % y al 100 %. Seguir las notas en un teclado físico. Si se incluye audio, comprobar su sincronía con la guía visual.
4. Medir la cadencia de la animación durante una sesión en la Surface a 25 % y 100 %. En una pantalla configurada a 60 Hz, comprobar si se mantiene cerca de 60 fps (unos 16,7 ms por fotograma) y registrar las caídas sostenidas.
5. Registrar el resultado y las comprobaciones pendientes.

## Registros de sesión

En los cambios Spec-less, actualizar las [notas de sesión](session.notes.txt) con el último resultado, el siguiente paso y los bloqueos o preguntas pendientes. Añadir al log diario una entrada por avance o comprobación relevante, con hora local, nivel y resultado. Guardar cada día en `docs/process/logs/YYYY-MM-DD.log` y añadir las entradas en orden cronológico.

Si aparecen hallazgos que requieren seguimiento, usar la plantilla de Issue Log. Incorporar el registro de cambios al publicar versiones. [Plantillas de AIDDbook](https://github.com/AIDDlabs/AIDDbook/tree/main/examples/templates).
