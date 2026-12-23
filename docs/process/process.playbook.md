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
4. Para distribuir la aplicación, sigue la [prueba en Surface](PRUEBA.txt) en horizontal a 60 Hz. Prueba también un MIDI local con varias pistas. Elige la melodía por tacto y síguela en el teclado físico.
5. Repite la prueba al 70 % y al 100 %. Registra la sincronía, los fps, la racha máxima bajo 55 fps y los pendientes de cada velocidad.

## Flujo de Git

Parte de `main`. Revisa `git status --short` y `git diff` antes de cada commit.
Incluye solo los archivos del cambio. Guarda cada avance coherente en un commit local con un mensaje descriptivo en español.
Comprueba el estado final. Publica en remoto solo a petición del usuario.

## Release portátil en Windows

El [flujo de GitHub Actions](../../.github/workflows/release.yml) precarga las dependencias de Rust desde `main` al cambiar los manifiestos de Cargo, el cálculo de la clave o el propio flujo. Si cambian las dependencias, espera a que termine la precarga antes de enviar el tag para aprovecharla. Sin caché, la publicación compila desde cero.

Para comprobar la caché sin publicar, ejecuta «Release portátil» manualmente sobre `main`. Revisa «Recuperar dependencias de Rust» y «Compilar sin publicar». Solo el envío de un tag `v*` prepara el instalador, el ZIP y el borrador.

El [escenario de publicación](../product/features/F0005.publicacion.feature) define el resultado del envío del tag. Comprueba las restricciones de la [distribución](../programming/programming.blueprint.md#requisitos) antes de publicar.

Para comprobar el actualizador, ejecuta `powershell.exe -NoProfile -File tests/update.ps1` y `cargo test --manifest-path src-tauri/Cargo.toml --lib`. Comprueba en una carpeta de prueba el paso de una beta a otra sin modificar los MIDI ni los JSON.

La edición personal usa el SHA-256 de GitHub. Para exigir firma, sustituye el marcador de [clave pública](../../src-tauri/update-public.xml) por la exportación RSA pública XML de al menos 3072 bits y configura la privada XML solo en el secreto de Actions `ASTRO_SIGNING_KEY`. El [firmante](../../scripts/sign-update.ps1) firma la versión, un espacio y el SHA-256 hexadecimal en mayúsculas con RSA PKCS#1 y SHA-256. Distribuye la primera edición con clave por un canal de confianza. Las siguientes exigen el archivo adjunto `.zip.sig`.

1. Prepara el [entorno](../../README.md#desarrollo). Cierra la aplicación si se ejecuta desde la carpeta de compilación.
2. Sustituye la versión de ejemplo en `bun run version 0.1.0`. Usa un sufijo como `-beta.1` para una versión preliminar.
3. Resume las novedades para el usuario en el [historial](../../CHANGELOG.md). Revisa las licencias y los permisos de cada MIDI incluido en `$samples`.
4. Ejecuta `bun run release` desde la raíz. El [script](../../scripts/portable.ps1) genera en `src-tauri/target/release/` el ZIP verificado, `SHA256SUMS.txt`, el instalador `-Setup.exe` y su `.sha256`. Mantén separadas las sumas para que las betas anteriores puedan verificar el ZIP. Prueba [la instalación](../product/features/F0008.instalacion.feature) y la conservación de datos con una cuenta de prueba.
5. Confirma los cambios. Con autorización, sube `main` y el tag anotado de la versión, por ejemplo `v0.1.0`.
6. Descarga el instalador y el ZIP del borrador que genera [GitHub Actions](../../.github/workflows/release.yml). Compara cada SHA-256 con su suma adjunta.
7. Valida el paquete en Surface. Registra la versión, la arquitectura, la suma y los resultados.
8. Encabeza las notas del borrador con el enlace directo al instalador para Windows x64. Ofrece el ZIP como alternativa. Publica manualmente tras la validación y la autorización. Comprueba los enlaces públicos y actualiza las descargas del README.

Detén la promoción a estable si falla la instalación, se pierden ajustes o hay problemas de sincronía. Conserva la carpeta de prueba. No reutilices tags publicados.

## Trabajo abierto

Actualiza las [notas de sesión](session.notes.txt) en cuanto conozcas una acción (NEXT), un bloqueo (BLOCK), una pregunta (QUESTION) o un fallo (PROBLEM). Para cada fallo indica qué ocurrió, qué se esperaba y la causa si se conoce. Retira cada elemento al resolverlo. Git conserva el historial.
