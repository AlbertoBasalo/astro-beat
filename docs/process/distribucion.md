# Astro-beat — Distribución

> Este documento explica cómo publicar una versión para Windows y cómo comprobar el instalador y el actualizador. Léelo solo cuando el cambio afecte a la distribución.

## Release portátil en Windows

Mantén sencilla la distribución. Antes de añadir trámites, costes o gestión de claves, comprueba si Windows o GitHub los exigen para el canal elegido. La versión estable puede publicarse con las comprobaciones actuales de SHA-256, sin firmar el instalador ni activar la firma de actualizaciones.

Astro-beat es una aplicación personal. Cuando el usuario pida una release, publica una versión estable por defecto. Reserva las betas para peticiones explícitas. Desde una versión estable, el actualizador solo ofrece otras estables. La petición autoriza el push y la publicación de esa versión. Informa al terminar con el enlace de descarga. Avisa antes si hay un bloqueo.

Para una versión estable, consulta los [resultados de Surface](../../CHANGELOG.md#práctica-en-windows-y-surface) de [B6](../PROGRAMMING.md#requisitos). Si hay indicios de regresión, sigue la [verificación](../../AGENTS.md#verificación).

1. Actualiza la versión con `bun run version <versión>` y resume las novedades en el [historial](../../CHANGELOG.md). Si es estable, pon sus enlaces en el [README](../../README.md).
2. Integra los cambios en `main`. Si cambian las dependencias de Rust, espera a que termine la precarga de `main`.
3. Lanza sobre `main` el flujo «Release portátil» con el número de la versión, sin la `v`. Usa **Run workflow** en [Actions](https://github.com/AlbertoBasalo/astro-beat/actions/workflows/release.yml) o `gh workflow run release.yml --ref main -f version=<versión>`.
4. El [flujo](../../.github/workflows/release.yml) ejecuta las pruebas, compila, comprueba las sumas, crea el tag y [publica la versión](../product/features/F0005.publicacion.feature). No hay borrador que aprobar. Las notas salen del historial. El usuario se encarga de probar las descargas, la instalación y la actualización.

Reserva `bun run release` local para diagnosticar fallos o probar cambios del instalador. Para publicar, basta con las comprobaciones automáticas de GitHub Actions. Evita repetirlas localmente o esperar a una prueba manual en Surface. No crees el tag a mano: el flujo rechaza una versión que ya lo tiene. Para compilar sin publicar, lanza el flujo sin número.

Si el flujo falla antes de publicar, no crea el tag. Corrige la causa y lánzalo de nuevo con el mismo número.

## Mantenimiento del instalador y del actualizador

Si cambia el instalador, comprueba [la instalación y la conservación de datos](../product/features/F0008.instalacion.feature) con una cuenta de prueba.

Para comprobar el actualizador, ejecuta `powershell.exe -NoProfile -File tests/update.ps1` y `cargo test --manifest-path src-tauri/Cargo.toml --lib`. Comprueba en una carpeta de prueba el paso de una beta a otra sin modificar los MIDI ni los JSON.

Si Windows bloquea los scripts locales, prueba `powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File tests/update.ps1`. Esta opción solo afecta a ese proceso.

La edición personal usa el SHA-256 de GitHub. Para exigir firma, sustituye el marcador de [clave pública](../../src-tauri/update-public.xml) por la exportación RSA pública XML de al menos 3072 bits y configura la privada XML solo en el secreto de Actions `ASTRO_SIGNING_KEY`. El [firmante](../../scripts/sign-update.ps1) firma la versión, un espacio y el SHA-256 hexadecimal en mayúsculas con RSA PKCS#1 y SHA-256. Distribuye la primera edición con clave por un canal de confianza. Las siguientes exigen el archivo adjunto `.zip.sig`.
