# Astro-beat — Decisiones de arquitectura

El [Blueprint](programming.blueprint.md) describe la implementación actual.

## ADR 1 · Interfaz compartida

La práctica debe funcionar en Windows sin un servidor de desarrollo. Tauri 2 carga la interfaz compilada por Vite en WebView2. El lector MIDI y el motor de práctica se mantienen en TypeScript para probarlos sin abrir una ventana. Rust limita el acceso a funciones nativas.

## ADR 2 · Biblioteca portátil

El usuario puede trasladar sus temas y ajustes con la aplicación. Windows guarda los MIDI y los JSON junto al ejecutable. El instalador trabaja por usuario y separa los archivos que gestiona de los datos personales. La carpeta debe admitir escritura. El navegador usa OPFS para el desarrollo.

## ADR 3 · Actualización común a las dos ediciones

La instalación por usuario y la edición portátil comparten el ZIP. El actualizador verifica el paquete antes de sustituir los archivos de la aplicación. La suma del instalador se publica aparte para conservar la compatibilidad con las primeras betas. Mantenemos SHA-256 como opción predeterminada para publicar la edición personal sin gestionar claves, también en versiones estables. Una compilación con clave pública exige además una firma válida.

## ADR 4 · Biblioteca independiente de la instalación

Implementada en F0010. Se conserva el ADR 2 para la biblioteca anterior. Un JSON por tema limita el alcance de los conflictos. Cada versión tiene un MIDI completo para poder abrirla sin reconstruir una secuencia de ediciones.

Cada equipo mantendrá su propia instalación y guardará localmente la ruta de la carpeta de biblioteca elegida por el usuario. Dentro de la biblioteca, las referencias a archivos serán relativas a esa carpeta. Así, el ordenador y la Surface podrán usar rutas locales distintas para la misma biblioteca.

La carpeta podrá ser local, portátil o estar sincronizada por un servicio como OneDrive. Astro-beat trabajará con archivos locales y delegará la sincronización en el servicio elegido. Para practicar sin conexión, los archivos necesarios deberán estar disponibles en el dispositivo.

## ADR 5 · Referencias de práctica y persistencia

[S0029](specs/archive/S0029.mantenibilidad-src.spec.md) comparte la apertura y la edición mediante [dos adaptadores](../../src/app/songs.ts). La biblioteca anterior identifica cada MIDI por su ruta real. Mi repertorio lo identifica por tema, arreglo y versión opcional. Así se validan los ajustes sin inventar rutas y cada formato conserva su fecha de último uso. Las escrituras de práctica pasan por la misma cola que espera la aplicación antes de actualizarse. Las preferencias siguen en el equipo. Las versiones y la recuperación de conflictos pertenecen a Mi repertorio.

## ADR 6 · Organización por funcionalidades

La práctica y el editor necesitan aplicar las mismas reglas de selección de pistas. Además, ambos trabajan con los dos formatos de biblioteca. Para evitar que cada pantalla dependa de cómo se guarda un tema, separamos las reglas comunes de la coordinación entre funcionalidades.

Cada carpeta de `features/` importa sus propios módulos y los de `shared/`. Los módulos compartidos son independientes de las pantallas. El arranque en `main.ts` y los módulos de `app/` conectan las funcionalidades. Por ejemplo, [workspace.ts](../../src/app/workspace.ts) entrega al [editor](../../src/features/editor/editor.ts) las operaciones para guardar versiones y exportar copias.

Al añadir código, empieza en la funcionalidad que lo usa. Si varias necesitan la misma regla, sitúala en el [módulo compartido correspondiente](programming.blueprint.md#organización-de-src). Si necesitan coordinarse, conecta sus operaciones en `app/`.
