# Astro-beat — Decisiones de arquitectura

El [Blueprint](programming.blueprint.md) describe la implementación actual.

## ADR 1 · Interfaz compartida

La práctica debe funcionar en Windows sin un servidor de desarrollo. Tauri 2 carga la interfaz compilada por Vite en WebView2. El lector MIDI y el motor de práctica se mantienen en TypeScript para probarlos sin abrir una ventana. Rust limita el acceso a funciones nativas.

## ADR 2 · Biblioteca portátil

El usuario puede trasladar sus temas y ajustes con la aplicación. Windows guarda los MIDI y los JSON junto al ejecutable. El instalador trabaja por usuario y separa los archivos que gestiona de los datos personales. La carpeta debe admitir escritura. El navegador usa OPFS para el desarrollo.

## ADR 3 · Actualización común a las dos ediciones

La instalación por usuario y la edición portátil comparten el ZIP. El actualizador verifica el paquete antes de sustituir los archivos de la aplicación. La suma del instalador se publica aparte para conservar la compatibilidad con las primeras betas. Mantenemos SHA-256 como opción predeterminada para publicar la edición personal sin gestionar claves, también en versiones estables. Una compilación con clave pública exige además una firma válida.
