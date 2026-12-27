# Astro-beat — Playbook

> Este Playbook explica cómo acordar, desarrollar, verificar y entregar un cambio en Astro-beat.

## Sesión

Lee [SESSION.txt](../../SESSION.txt) y compara su contenido con `git status --short`. Sigue las [instrucciones de inicio](../../AGENTS.md#contexto). Si falta una tarea, consulta primero NEXT y después el [Roadmap](../../ROADMAP.md).

Actualiza el estado en cuanto cambie. Mantén hasta tres elementos por sección y retira los que dejen de ser actuales.

| Sección | Qué registrar |
| --- | --- |
| NEXT | La siguiente acción concreta. |
| LAST | El resultado del último paso completado. |
| BLOCK | La causa que impide avanzar. |
| QUESTION | La decisión pendiente del responsable. |

Si queda un fallo sin resolver, regístralo en `FINDINGS.md` en la raíz. Crea el archivo solo cuando haya un fallo abierto. Indica qué ocurrió, qué se esperaba y la causa si se conoce. Retira cada fallo al resolverlo. Git conserva el historial.

## Acordar

Revisa el [alcance](../product/product.brief.md#alcance) y determina si cambia lo que el usuario puede observar. Si la petición contradice un escenario, avisa al responsable.

Para cambios grandes, acuerda un plan breve. Si otra sesión debe continuar el trabajo, enlaza el plan desde [SESSION.txt](../../SESSION.txt).

## Desarrollar

Parte de `main`.

- Si se conserva el comportamiento, haz el cambio y comprueba el resultado.
- Si cambia, actualiza primero los escenarios de las [Features](../product/features/) y después el código. Resume el cambio en el [historial](../../CHANGELOG.md).

Conserva los ID F, SC y B. No reutilices los retirados. El [Blueprint](../programming/programming.blueprint.md#requisitos) enlaza las [restricciones del sistema](../programming/constraints.md). Registra las decisiones duraderas en el [ADR](../programming/ADR.md).

## Verificar

1. Comprueba los enlaces locales y sus anclas. Contrasta los ID F y SC con el [índice de pruebas](../product/features/README.md). Revisa los ID B y la coherencia entre Brief, Blueprint y Playbook.
2. Si cambia el código, ejecuta `bun run verify` para comprobar formato, análisis estático, tipos y pruebas. Si falla una prueba, revisa el comportamiento acordado y el historial antes de modificarla.
3. Si cambia la ventana, comprueba el resultado en el escritorio.
4. Para la versión estable, consulta los resultados de la [prueba en Surface](PRUEBA.txt) registrados en el [Roadmap](../../ROADMAP.md). Repite la prueba solo si hay indicios de regresión.

### Mantenimiento del instalador y del actualizador

Si cambia el instalador, comprueba [la instalación y la conservación de datos](../product/features/F0008.instalacion.feature) con una cuenta de prueba.

Para comprobar el actualizador, ejecuta `powershell.exe -NoProfile -File tests/update.ps1` y `cargo test --manifest-path src-tauri/Cargo.toml --lib`. Comprueba en una carpeta de prueba el paso de una beta a otra sin modificar los MIDI ni los JSON.

La edición personal usa el SHA-256 de GitHub. Para exigir firma, sustituye el marcador de [clave pública](../../src-tauri/update-public.xml) por la exportación RSA pública XML de al menos 3072 bits y configura la privada XML solo en el secreto de Actions `ASTRO_SIGNING_KEY`. El [firmante](../../scripts/sign-update.ps1) firma la versión, un espacio y el SHA-256 hexadecimal en mayúsculas con RSA PKCS#1 y SHA-256. Distribuye la primera edición con clave por un canal de confianza. Las siguientes exigen el archivo adjunto `.zip.sig`.

## Entregar

Comprueba los [criterios de cierre](../../AGENTS.md#criterios-de-cierre). Retira el plan y su enlace al terminar. Actualiza [SESSION.txt](../../SESSION.txt) con el estado que quedará tras el commit.

Revisa `git status --short` y `git diff` antes de cada commit. Incluye solo los archivos del cambio. Guarda cada avance coherente en un commit local con un mensaje descriptivo en español. Documenta el motivo y las pruebas en el commit o la solicitud de integración.

Comprueba el estado final. Publica en remoto solo a petición del usuario.

### Release portátil en Windows

Mantén sencilla la distribución. Antes de añadir trámites, costes o gestión de claves, comprueba si Windows o GitHub los exigen para el canal elegido. La versión estable puede publicarse con las comprobaciones actuales de SHA-256, sin firmar el instalador ni activar la firma de actualizaciones.

Astro-beat es una aplicación personal. Cuando el usuario pida una release, publica una versión estable por defecto. Reserva las betas para peticiones explícitas. Desde una versión estable, el actualizador solo ofrece otras estables. La petición autoriza el push y la publicación de esa versión. Informa al terminar con el enlace de descarga. Avisa antes si hay un bloqueo.

1. Actualiza la versión con `bun run version <versión>` y resume las novedades en el [historial](../../CHANGELOG.md).
2. Confirma los cambios y sube `main` y el tag anotado `v<versión>`. Si cambian las dependencias de Rust, espera a que termine la precarga de `main` antes de enviar el tag.
3. [GitHub Actions](../../.github/workflows/release.yml) ejecuta las pruebas, compila, comprueba las sumas y prepara el [borrador](../product/features/F0005.publicacion.feature). Si termina bien, publica el borrador con los enlaces al instalador y al ZIP. Actualiza el [README](../../README.md). El usuario se encarga de probar las descargas, la instalación y la actualización.

Reserva `bun run release` local para diagnosticar fallos o probar cambios del instalador. Para publicar, basta con las comprobaciones automáticas de GitHub Actions. Evita repetirlas localmente o esperar a una prueba manual en Surface. No reutilices tags publicados.
