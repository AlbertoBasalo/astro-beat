# Arquitectura de Astro-beat

Consulta el [mapa de módulos](../PROGRAMMING.md#dónde-está-cada-cosa) para localizar el código.

## De los archivos a la ventana

```mermaid
flowchart TD
  A["src/ e index.html"] --> V["Vite"]
  V -->|Desarrollo| D["Servidor local en 127.0.0.1:1420"]
  V -->|Distribución| B["dist/ · HTML, JavaScript, CSS"]
  C["src-tauri/ · configuración, icono y arranque en Rust"] --> T["Tauri y Cargo"]
  B -->|Recursos integrados| T
  T --> E["astro-beat.exe"]
  E --> W["Ventana con WebView2"]
  D -->|Solo en desarrollo| W
  W <-->|Plugin de archivos| P["config.json, temas.json y midi/ junto al ejecutable"]
  W <-->|Puente de Rust| R["Mi repertorio · carpeta elegida en Windows"]
  M["Archivo MIDI local"] -->|Lo elige el usuario| W
```

- **`src/`:** la aplicación. Lee el MIDI, calcula cuándo toca cada nota, dibuja la guía y reproduce el sonido.
- **`src-tauri/`:** el proyecto nativo. Para cambiar el sonido o la caída de las notas basta con editar TypeScript.
- **`dist/` y `src-tauri/target/`:** se regeneran al compilar.

## Cómo se abre un tema

```mermaid
flowchart TD
  L["Biblioteca · rows.ts"] --> M["main.ts"]
  C["Mi repertorio · collection.ts"] --> M
  M --> O["app/opening.ts · openMidi"]
  O --> S["app/songs.ts · resolver temas guardados"]
  S --> T["Leer el MIDI y seleccionar la pista"]
  T -->|Problema| A["Mostrar el aviso en la biblioteca"]
  T -->|Tema preparado| W["app/workspace.ts"]
  W -->|Editar pistas| E["features/editor"]
  W -->|Practicar| P["features/practice"]
```

- **Apertura:** intenta recuperar la pista guardada. Si ya no es compatible, elige otra o abre el editor, según las pistas disponibles y el origen del tema.
