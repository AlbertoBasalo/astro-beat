# Astro-beat — Playbook

El cambio termina cuando cumple los [criterios de cierre](../../AGENTS.md#criterios-de-cierre).

## Cambios

Sigue el [inicio de sesión](../../AGENTS.md#contexto). Si falta una tarea, consulta primero NEXT y después el [Roadmap](../../ROADMAP.md).

¿Cambia lo que el usuario puede observar?

- **Directo**. Si se conserva el comportamiento, haz el cambio y comprueba el resultado.
- **Contrato**. Si cambia, actualiza primero los escenarios de las [Features](../product/features/) y después el código. Avisa al responsable si la petición contradice un escenario. Conserva los ID F y SC. No reutilices los retirados.

Para cambios grandes, acuerda un plan breve y retíralo al terminar. Mantén las restricciones de calidad en el [Blueprint](../programming/programming.blueprint.md#requisitos) y las decisiones duraderas en el [ADR](../programming/ADR.md). Documenta el motivo y las pruebas en el commit o la solicitud de integración.

## Verificación y publicación

1. Comprueba los enlaces locales, los ID y la coherencia entre Brief, Blueprint y Playbook.
2. Si cambia el código, ejecuta `bun run verify` para comprobar formato, análisis estático, tipos y pruebas. Si falla una prueba, revisa el comportamiento acordado y el historial antes de modificarla.
3. Si cambia la ventana, comprueba el resultado en el escritorio.
4. Para la versión estable, consulta los resultados de la [prueba en Surface](PRUEBA.txt) registrados en el [Roadmap](../../ROADMAP.md). Repite la prueba solo si hay indicios de regresión.

## Flujo de Git

Parte de `main`. Revisa `git status --short` y `git diff` antes de cada commit.
Incluye solo los archivos del cambio. Guarda cada avance coherente en un commit local con un mensaje descriptivo en español.
Comprueba el estado final. Publica en remoto solo a petición del usuario.

## Release portátil en Windows

Cuando el usuario pida una release, publica la siguiente beta salvo que indique otra versión. La petición autoriza el push y la publicación de esa versión. Informa al terminar con el enlace de descarga. Avisa antes si hay un bloqueo.

1. Actualiza la versión con `bun run version <versión>` y resume las novedades en el [historial](../../CHANGELOG.md).
2. Confirma los cambios y sube `main` y el tag anotado `v<versión>`. Si cambian las dependencias de Rust, espera a que termine la precarga de `main` antes de enviar el tag.
3. [GitHub Actions](../../.github/workflows/release.yml) ejecuta las pruebas, compila, comprueba las sumas y prepara el [borrador](../product/features/F0005.publicacion.feature). Si termina bien, publica el borrador con los enlaces al instalador y al ZIP. Comprueba las descargas públicas y actualiza el [README](../../README.md).

Reserva `bun run release` local para diagnosticar fallos o probar cambios del instalador. Las betas no requieren repetir la prueba en Surface. No reutilices tags publicados.

## Mantenimiento del instalador y del actualizador

Si cambia el instalador, comprueba [la instalación y la conservación de datos](../product/features/F0008.instalacion.feature) con una cuenta de prueba.

Para comprobar el actualizador, ejecuta `powershell.exe -NoProfile -File tests/update.ps1` y `cargo test --manifest-path src-tauri/Cargo.toml --lib`. Comprueba en una carpeta de prueba el paso de una beta a otra sin modificar los MIDI ni los JSON.

La edición personal usa el SHA-256 de GitHub. Para exigir firma, sustituye el marcador de [clave pública](../../src-tauri/update-public.xml) por la exportación RSA pública XML de al menos 3072 bits y configura la privada XML solo en el secreto de Actions `ASTRO_SIGNING_KEY`. El [firmante](../../scripts/sign-update.ps1) firma la versión, un espacio y el SHA-256 hexadecimal en mayúsculas con RSA PKCS#1 y SHA-256. Distribuye la primera edición con clave por un canal de confianza. Las siguientes exigen el archivo adjunto `.zip.sig`.

## Trabajo abierto

Actualiza las [notas de sesión](session.notes.txt) en cuanto conozcas una acción (NEXT), un bloqueo (BLOCK), una pregunta (QUESTION) o un fallo (PROBLEM). Para cada fallo indica qué ocurrió, qué se esperaba y la causa si se conoce. Retira cada elemento al resolverlo. Git conserva el historial.
