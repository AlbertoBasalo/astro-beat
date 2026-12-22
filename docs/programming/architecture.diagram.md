# Arquitectura de Astro-beat

> Tauri abre la ventana de Windows. Dentro de ella, WebView2 ejecuta la interfaz y la lógica que escribimos en TypeScript.

Consulta el [Blueprint](programming.blueprint.md) para las restricciones técnicas.

## De los archivos fuente a la ventana

```mermaid
flowchart TD
  A["src/ e index.html"] --> V["Vite"]
  V -->|Desarrollo| D["Servidor local en 127.0.0.1:1420"]
  V -->|Distribución| B["dist/ · HTML, JavaScript, CSS y fuente"]
  C["src-tauri/ · configuración, icono y arranque en Rust"] --> T["Tauri y Cargo"]
  B -->|Recursos integrados| T
  T --> E["astro-beat.exe"]
  E --> W["Ventana con WebView2"]
  D -->|Solo en desarrollo| W
  W <-->|Plugin de archivos| P["config.json, temas.json y midi/ junto al ejecutable"]
  M["Archivo MIDI local"] -->|Lo elige el usuario| W
```

## Por qué hay dos carpetas de código

- En `src/` está la aplicación. TypeScript lee el MIDI y calcula cuándo toca cada nota. Canvas dibuja la guía y Web Audio reproduce la mezcla con instrumentos MIDI o piano. La guía y el audio comparten la posición del tema.
- En `src-tauri/` está el proyecto nativo. `tauri.conf.json` define la ventana y cómo cargar la interfaz. `Cargo.toml` declara las dependencias de Rust. `main.rs` y `lib.rs` arrancan Tauri. Para cambiar el sonido o la caída de las notas basta con editar TypeScript.
- Git conserva ambos proyectos y sus archivos de bloqueo. `dist/` y `src-tauri/target/` se regeneran al compilar. El ZIP se entrega por separado.

## Qué necesita cada equipo

**Para desarrollar en Windows**, instala Bun, Rust con Cargo, las herramientas de compilación de C++ y WebView2. Tras instalar las dependencias, `bun run tauri dev` abre la ventana y carga la web desde Vite. El servidor local permite ver los cambios durante el desarrollo.

**Para practicar**, extrae el ZIP en Windows compatible con la arquitectura del ejecutable y abre `astro-beat.exe`. WebView2 Runtime aporta el motor del navegador. La interfaz ya viaja dentro del ejecutable, así que puedes practicar sin Internet, Bun, Rust ni servidor local. Los MIDI quedan fuera del ejecutable para que puedas elegir los ejemplos o abrir tus propios archivos.

## Cómo se distribuye

El [proceso de release](../process/process.playbook.md#release-portátil-en-windows) genera un ZIP portátil. Extraerlo deja los archivos en una carpeta. Un instalador MSI o NSIS sería una entrega distinta que podría gestionar accesos directos, desinstalación y la instalación de WebView2.

Consulta la [arquitectura de Tauri](https://v2.tauri.app/concept/architecture/), los [requisitos de desarrollo](https://v2.tauri.app/start/prerequisites/) y la [distribución de WebView2](https://learn.microsoft.com/es-es/microsoft-edge/webview2/concepts/distribution).
