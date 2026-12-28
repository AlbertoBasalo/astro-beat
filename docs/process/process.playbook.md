# Astro-beat — Playbook

> Este Playbook explica cómo acordar, desarrollar, verificar y entregar un cambio en Astro-beat.

## Board

- Al empezar, lee el [Board](../../BOARD.md) o créalo si falta, ejecuta `git status --short` y corrige tus elementos. Sigue [AGENTS.md](../../AGENTS.md#proceso).
- Consulta NEXT por prioridad. Si no hay tareas, revisa el [Roadmap](../../ROADMAP.md).
- Al terminar un paso, actualiza LAST con el último resultado por responsable y NEXT con la acción siguiente.
- Si no puedes continuar, mueve la tarea a BLOCK y explica la causa.
- Si hace falta decidir, escribe la pregunta en QUESTION con `@alberto`. El agente que reciba la respuesta retirará la pregunta.
- Si otra persona o agente debe actuar, añade la tarea a NEXT con su mención. Desde entonces, solo el responsable puede modificarla.
- Usa una línea por elemento con el formato `` `@codex`: tarea ``. Usa `@alberto` para las tareas del usuario.
- Admite hasta diez elementos por sección y notas de GitHub. Si sobran, lleva objetivos al Roadmap, fallos a Findings y acuerdos a la Spec.
- Incluye el Board con el estado final en el último commit del cambio. Los commits que solo trasladan contenido no lo necesitan.

### Fallos pendientes

Si queda un fallo sin resolver, regístralo en `FINDINGS.md` en la raíz. Crea el archivo solo cuando haya un fallo abierto. Indica qué ocurrió, qué se esperaba y la causa si se conoce. Retira cada fallo al resolverlo. Git conserva el historial.

## Acordar

Revisa el [alcance](../product/product.brief.md#alcance) y determina si cambia lo que el usuario puede observar. Si la petición contradice un escenario, avisa al responsable.

Si el cambio cabe en la conversación, continúa sin Spec. Para cambios grandes, acuerda un plan breve y enlázalo desde el Board si queda trabajo abierto.
Propón una Spec en [la carpeta de Specs](../programming/specs/) si necesitas validar el acuerdo por escrito, delegarlo o controlar varias partes pendientes.
Explica el motivo en una frase. Si hace falta aprobación antes de programar, espera a que Alberto cambie `draft` a `approved`.
Sigue las [reglas de documentos](documents.md#dónde-registrar-cada-dato).

## Desarrollar

Parte de `main`. Usa `tipo/id-descripción` con Spec y `tipo/descripción` sin ella. Elige `feat`, `fix`, `refactor`, `test`, `docs` o `chore`.

- Si se conserva el comportamiento, haz el cambio y comprueba el resultado.
- Si cambia, actualiza primero los escenarios de las [Features](../product/features/) y después el código. Resume el cambio en el [historial](../../CHANGELOG.md).

Conserva los ID F, SC, B y ADR. No reutilices los retirados. El [Blueprint](../programming/programming.blueprint.md#requisitos) enlaza las [restricciones del sistema](../programming/constraints.md). Registra las decisiones duraderas en el [ADR](../programming/ADR.md).

## Verificar

1. Comprueba los enlaces locales y sus anclas. Contrasta los ID F y SC con el [índice de pruebas](../product/features/README.md). Revisa los ID B y la coherencia entre Brief, Blueprint y Playbook.
2. Si cambia el código, ejecuta el [comando de verificación](../../AGENTS.md#criterios-de-cierre) para comprobar formato, análisis estático, tipos y pruebas. Si falla una prueba, revisa el comportamiento acordado y el historial antes de modificarla.
3. Si cambia la ventana, comprueba el resultado en el escritorio.
4. Para la versión estable, consulta los resultados de la [prueba en Surface](surface.md) registrados en el [historial de 0.1.0](../../CHANGELOG.md#práctica-en-windows-y-surface). Repite la prueba solo si hay indicios de regresión.

### Mantenimiento del instalador y del actualizador

Si cambia el instalador, comprueba [la instalación y la conservación de datos](../product/features/F0008.instalacion.feature) con una cuenta de prueba.

Para comprobar el actualizador, ejecuta `powershell.exe -NoProfile -File tests/update.ps1` y `cargo test --manifest-path src-tauri/Cargo.toml --lib`. Comprueba en una carpeta de prueba el paso de una beta a otra sin modificar los MIDI ni los JSON.

La edición personal usa el SHA-256 de GitHub. Para exigir firma, sustituye el marcador de [clave pública](../../src-tauri/update-public.xml) por la exportación RSA pública XML de al menos 3072 bits y configura la privada XML solo en el secreto de Actions `ASTRO_SIGNING_KEY`. El [firmante](../../scripts/sign-update.ps1) firma la versión, un espacio y el SHA-256 hexadecimal en mayúsculas con RSA PKCS#1 y SHA-256. Distribuye la primera edición con clave por un canal de confianza. Las siguientes exigen el archivo adjunto `.zip.sig`.

## Entregar

Comprueba los [criterios de cierre](../../AGENTS.md#criterios-de-cierre). Retira el plan y su enlace al terminar. Actualiza [BOARD.md](../../BOARD.md) con el estado que quedará tras el último commit.

Revisa `git status --short` y `git diff` antes de cada commit. Incluye solo los archivos del cambio. Guarda cada avance coherente en un commit local con un mensaje descriptivo en español según `tipo(ámbito): resultado (ID)`. Omite el ámbito o el ID cuando no procedan. Documenta el motivo y las pruebas en el commit o la solicitud de integración.

Archiva la Spec terminada con estado `done` en [el archivo de Specs](../programming/specs/archive/) y corrige los enlaces. Mantén vigentes las Features.
Cuando se cumpla la medida de un objetivo, retíralo del [Roadmap](../../ROADMAP.md) y registra su resultado en el [Changelog](../../CHANGELOG.md) en el mismo commit.
Acuerda con Alberto las nuevas funciones del [Brief](../product/product.brief.md#comportamiento) y el descarte de objetivos. Para descartar uno, retíralo y explica el motivo en el commit.
Pide aprobación antes de integrar. Comprueba el estado final. Publica en remoto solo a petición del usuario.

## Release portátil en Windows

Mantén sencilla la distribución. Antes de añadir trámites, costes o gestión de claves, comprueba si Windows o GitHub los exigen para el canal elegido. La versión estable puede publicarse con las comprobaciones actuales de SHA-256, sin firmar el instalador ni activar la firma de actualizaciones.

Astro-beat es una aplicación personal. Cuando el usuario pida una release, publica una versión estable por defecto. Reserva las betas para peticiones explícitas. Desde una versión estable, el actualizador solo ofrece otras estables. La petición autoriza el push y la publicación de esa versión. Informa al terminar con el enlace de descarga. Avisa antes si hay un bloqueo.

1. Actualiza la versión con `bun run version <versión>` y resume las novedades en el [historial](../../CHANGELOG.md).
2. Confirma los cambios y sube `main` y el tag anotado `v<versión>`. Si cambian las dependencias de Rust, espera a que termine la precarga de `main` antes de enviar el tag.
3. [GitHub Actions](../../.github/workflows/release.yml) ejecuta las pruebas, compila, comprueba las sumas y prepara el [borrador](../product/features/F0005.publicacion.feature). Si termina bien, publica el borrador con los enlaces al instalador y al ZIP. Actualiza el [README](../../README.md). El usuario se encarga de probar las descargas, la instalación y la actualización.

Reserva `bun run release` local para diagnosticar fallos o probar cambios del instalador. Para publicar, basta con las comprobaciones automáticas de GitHub Actions. Evita repetirlas localmente o esperar a una prueba manual en Surface. No reutilices tags publicados.
