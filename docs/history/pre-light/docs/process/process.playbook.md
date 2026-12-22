# Astro-beat — Playbook

> Cada cambio debe dejar constancia del motivo, el resultado y la forma de comprobarlo.

## Inicio de sesión

Sigue la [secuencia de inicio](../../AGENTS.md#inicio).
Si el usuario no indica la tarea, sigue este orden de prioridad.

1. Retoma el trabajo pendiente.
2. Busca una Request o una incidencia abierta.
3. Retoma la prioridad actual indicada en el [Roadmap](../../ROADMAP.md).

## Documentación

Antes de crear un documento, consulta el [catálogo](https://aiddlabs.github.io/AIDDbook/AIDD-Catalog.html) y las [plantillas de AIDDbook](https://github.com/AIDDlabs/AIDDbook/tree/v0.10.0/examples/templates).
Crea solo los documentos necesarios y enlázalos desde el documento fundacional de su área.
Acuerda el plan antes de fusionar plantillas en un proyecto existente. Conserva las decisiones locales.

Usa un título principal y una frase de propósito en cita.
Para cada documento fundacional, procura escribir entre 10 y 100 frases breves en español técnico simple.
Expresa una idea por frase. Usa el mismo término para el mismo concepto.
Divide por temas los documentos de más de 100 líneas, salvo los logs diarios y el historial de versiones.

## Rutas de cambio

[AGENTS.md](../../AGENTS.md#inicio) indica qué ruta elegir. Aplica el [modelo de cambios](https://github.com/AIDDlabs/AIDDbook/blob/v0.10.0/docs/aiddbot/change-model.md) de AIDDbook.

- **Spec-less** — Acuerda el resultado y compruébalo directamente. Si una tarea de mantenimiento no altera el comportamiento ni las restricciones, no necesita Spec ni requisitos nuevos. Registra el avance en las notas de sesión y el log diario.
- **Spec-first** — Antes del código, describe el problema, la solución y la verificación en una [Spec](https://github.com/AIDDlabs/AIDDbook/blob/v0.10.0/examples/templates/docs/programming/specs/id.slug.spec.md) temporal. Tras verificarla, [archívala](../programming/specs/archive/) sin volver a abrirla. Crea otra Spec para cada ampliación posterior.
- **Spec-anchored** — Si cambian escenarios o restricciones de una Spec vigente, abre una [Request](https://github.com/AIDDlabs/AIDDbook/blob/v0.10.0/examples/templates/docs/process/requests/id.slug.request.md) en `docs/process/requests/`. Actualiza las [Specs vigentes](../programming/specs/) antes del código. Crea una por función independiente. Registra el resultado y mueve la Request a `requests/archive/`. Conserva las Specs vigentes.

### Trazabilidad y cierre

- Conserva las [Features](../product/features/) y las pruebas aplicables en todas las rutas. Usa la [plantilla de Feature](https://github.com/AIDDlabs/AIDDbook/blob/v0.10.0/examples/templates/docs/product/features/id.slug.feature) para escenarios nuevos.
- Consulta el archivo antes de asignar un ID. Conserva el ID de cada escenario aunque cambie de archivo.
- Relaciona Requests y Specs con `related`. Asigna como máximo una Spec principal por Feature.
- Los escenarios definen el comportamiento observable. Describe el caso con Dado, Cuando y Entonces. Mantén separadas la automatización y la evidencia.
- Cada escenario lleva su ID, por ejemplo `@SC0018`. Hereda la Spec principal de la Feature. Añade solo las demás Specs que cubre, por ejemplo `@S0008`. No etiquetes requisitos.
- Reserva EARS para restricciones de calidad. Usa «El sistema deberá…» o «Si ocurre…, entonces el sistema deberá…». Evita repetir el escenario en la Spec.
- En Verificación de cada Spec, enlaza sus Features y comprueba las restricciones locales `R1` a `R9`. Las transversales llevan ID `B` en el [Blueprint](../programming/programming.blueprint.md#requisitos).
- Divide la Spec por función antes del décimo escenario o de la décima restricción. Para contar escenarios incluye las etiquetas heredadas.
- Identifica cada prueba nueva por el escenario, la restricción local completa o la transversal que verifica. Ejemplos válidos son `SC0018`, `S0003R3` y `B1`.
- En Requests y Specs, usa `draft` durante la definición y `active` durante el trabajo y la verificación.
- Usa `done` tras verificar el resultado o `failed` si abandonas el cambio. Mantén `active` mientras falten comprobaciones.

## Verificación y publicación

1. Comprueba los enlaces locales, los ID y la coherencia entre Brief, Blueprint y Playbook.
2. Si cambia el código, ejecuta `bun run verify` para comprobar los tipos y las pruebas. Si falla una prueba, revisa el comportamiento acordado y el historial antes de modificarla.
3. Si cambia la ventana, comprueba el resultado en el escritorio.
4. Para distribuir la aplicación, sigue la [prueba en Surface](PRUEBA.txt) en horizontal a 60 Hz. Prueba también un MIDI local con varias pistas. Elige la melodía por tacto y síguela en el teclado físico.
5. Repite la prueba al 70 % y al 100 %. Registra la sincronía, los fps, la racha máxima bajo 55 fps y los pendientes de cada velocidad.

## Flujo de Git

Revisa `git status --short` y `git diff` antes de cada commit.
Incluye solo los archivos del cambio. Guarda cada avance coherente en un commit local con un mensaje descriptivo en español.
Comprueba el estado final. Publica en remoto solo a petición del usuario.

## Release portátil en Windows

El [flujo de GitHub Actions](../../.github/workflows/release.yml) precarga las dependencias de Rust desde `main` al cambiar los manifiestos de Cargo, el cálculo de la clave o el propio flujo. Si cambian las dependencias, espera a que termine la precarga antes de enviar el tag para aprovecharla. Sin caché, la publicación compila desde cero.

Para comprobar la caché sin publicar, ejecuta «Release portátil» manualmente sobre `main`. Revisa «Recuperar dependencias de Rust» y «Compilar sin publicar». Solo el envío de un tag `v*` prepara el instalador, el ZIP y el borrador.

El [escenario de publicación](../product/features/F0005.publicacion.feature) define el resultado del envío del tag. Comprueba las restricciones de la [distribución](../programming/specs/S0008.release.spec.md#verificación) antes de publicar.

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

## Registros de sesión

Mantén siempre las [notas de sesión](session.notes.txt) en este orden, sin acumular historial. Usa NEXT para hasta tres próximos pasos, BLOCK para los bloqueos, LAST para el último avance y QUESTION para las preguntas abiertas. Si no hay bloqueos, escribe «- Ninguno» y, si no hay preguntas, «- Ninguna».

Registra las acciones y comprobaciones en el [log diario](logs/) por orden cronológico.
Usa la fecha local para `YYYY-MM-DD.log` y empieza cada entrada con la hora local.
Usa INFO para avances, WARN para publicaciones y ERROR para fallos o hallazgos.

Mantén solo [incidencias abiertas](../../ISSUELOG.md). Enlaza cada fila del índice con su sección.
Anota el ID, la fecha y hora locales, el tipo y las referencias. Usa `YYYY-MM-DD HH:MM` y el tipo `functional` o `implementation`.
Describe lo observado, lo esperado y la causa conocida. Avanza el ID sin reutilizar números.
Tras verificar la corrección, registra el ID, la solución y las pruebas en el log diario.
Después, retira la fila y la sección.
