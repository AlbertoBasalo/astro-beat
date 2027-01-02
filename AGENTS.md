# Astro-beat — Instrucciones para agentes

> Astro-beat debe ayudar a una persona principiante a seguir una melodía con una mano en un teclado físico. Tú eliges cómo, dentro de estos límites:

- Pide aprobación a Alberto antes de ampliar el [alcance](docs/PRODUCT.md#funciones), integrar en `main` o publicar en remoto.
- No modifiques los datos personales de la biblioteca. Usa siempre una carpeta de prueba.
- Distribuye solo temas y sonidos cuya licencia lo permita. No subas los MIDI del usuario al repositorio ni a un servidor.
- Conserva el [histórico](docs/history/) sin cambios. En las [Specs archivadas](specs/archive/) corrige solo enlaces rotos.
- Este proyecto usa el perfil Full de [AIDDbase](https://github.com/AIDDlabs/AIDDbase) 1.10.1.
- Escribe los documentos en español, con los principios de ASD-STE100: frases cortas, una idea por línea y una sola palabra para cada cosa. Escribe cada dato en un solo lugar.
- Mantén cada documento por debajo de 100 instrucciones: líneas con texto, sin contar títulos, cabeceras de tabla, comentarios, código ni diagramas. Si este las supera, mueve su sección más grande a `docs/` y deja aquí un resumen y un enlace. CHANGELOG y los archivos históricos no tienen máximo.

## Producto

Una guía visual muestra a principiantes qué tecla pulsar y cuándo, sin conectar el teclado al ordenador.
Consulta los usuarios, las funciones y los términos en [PRODUCT](docs/PRODUCT.md).

## Programación

TypeScript coordina la guía y el audio, y Tauri conecta la aplicación con Windows.
Consulta las tecnologías, la arquitectura y los requisitos en [PROGRAMMING](docs/PROGRAMMING.md).

## Proceso

### Ciclo de cambio

- **Acordar** el cambio antes del código.
  - Si cambia lo que el usuario observa, cambia primero su [Feature](docs/product/features/). Para una nueva, usa el [modelo](docs/product/features/id.slug.feature). Si la petición contradice un escenario, avisa a Alberto.
  - Escribe una Spec en `specs/`, a partir del [modelo](specs/id.slug.spec.md), solo si el cambio no cabe en la conversación o si Alberto debe aprobarlo antes del código. El siguiente ID es `S0030`.
  - No programes una Spec en `draft`. Solo Alberto cambia su estado a `approved`.
  - Registra las decisiones duraderas en [Decisiones](docs/PROGRAMMING.md#decisiones) y los límites del sistema con su comprobación en [Requisitos](docs/PROGRAMMING.md#requisitos).
  - Conserva los ID F, SC, B, S y ADR. No reutilices los retirados.
- **Desarrollar** en una rama `tipo/descripción` a partir de `main`. Con Spec, usa `tipo/id-descripción`. Elige `feat`, `fix`, `refactor`, `test`, `docs` o `chore`.
- **Verificar** cada punto de [Verificación](#verificación).
- **Entregar** tras la aprobación de Alberto.
  - Antes de cada commit, revisa `git status --short` y `git diff`.
  - Guarda cada avance coherente en un commit en español, `tipo(ámbito): resultado (ID)`, con el motivo y las pruebas. Incluye solo los archivos del cambio.
  - Incluye el contenido final de STATUS en el último commit.
  - Archiva la Spec en `specs/archive/` con el estado `done`. La Feature sigue vigente.
  - Para publicar una versión, sigue [Distribución](docs/process/distribucion.md). La petición de Alberto autoriza el push y la publicación de esa versión.

### Verificación

- **Código:** pasa `bun run verify`. Si falla una prueba, revisa el comportamiento acordado antes de modificarla.
- **Resultado:** el cambio hace lo acordado y las pruebas lo demuestran.
- **Comportamiento:** cada escenario que cambia está comprobado, y la prueba nombra su ID. Usa la [tabla de escenarios y pruebas](docs/product/features/pruebas.md).
- **Ventana:** si cambia la interfaz, comprueba el resultado en el escritorio. Repite la [prueba en Surface](docs/process/surface.md) solo si hay indicios de regresión.
- **Instalador:** si cambian el instalador o el actualizador, sigue sus [comprobaciones](docs/process/distribucion.md#mantenimiento-del-instalador-y-del-actualizador).
- **Documentos:** coinciden con el código, también [MANUAL](MANUAL.md), y sus enlaces y anclas funcionan. Contrasta los ID F y SC con la tabla de pruebas y revisa los ID B.
- **Calidad:** lee el cambio como un revisor que no lo ha escrito. Busca errores, riesgos y deuda, como código duplicado o complejo, o un nombre que no esté en [Dominio](docs/PRODUCT.md#dominio).
- **Hallazgos:** corrige lo que encuentres. Si ahora no puedes, escríbelo en `FINDINGS.md` como fallo, riesgo o deuda.
- **Informe:** qué ha cambiado, las pruebas con los ID de los escenarios comprobados, lo que no has comprobado y lo que Alberto debe decidir.

### Seguimiento

- **[ROADMAP](ROADMAP.md):** qué queremos. Alberto fija las prioridades y los límites. Solo Alberto aprueba un cambio en los objetivos. Si «Ahora» se queda vacío, no inventes un objetivo: propón el siguiente en QUESTION de STATUS.
- **[STATUS](STATUS.md):** quién hace qué ahora. Léelo al empezar y compáralo con `git status --short`. Actualízalo al terminar un paso, si no puedes continuar y cuando una persona deba decidir.
- **Secciones de STATUS:** Lee NEXT por prioridad. Si está vacío, consulta ROADMAP. En LAST conserva el último resultado por responsable. Mueve los bloqueos a BLOCK con su causa. En QUESTION menciona a `@alberto` y retira la pregunta cuando recibas la respuesta.
- **Elementos de STATUS:** una línea cada uno, `` `@nombre`: tarea ``, y un máximo de 10 por sección. Cambia solo los tuyos. Para delegar una tarea, añádela a NEXT.
- **FINDINGS:** Léelo al empezar, si existe. Registra los fallos, riesgos y deudas pendientes de corrección. Antes de cada versión, revisa el proyecto completo y elige qué corregir. Borra un hallazgo cuando su corrección pase la verificación. Si Alberto decide no corregirlo, bórralo y explica el motivo en el commit.
- **[CHANGELOG](CHANGELOG.md):** qué ha cambiado para el usuario. Si cambia el comportamiento, resume el cambio aquí. Cuando se cumpla un objetivo, muévelo aquí desde ROADMAP, en el mismo commit.
