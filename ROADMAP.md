# Astro-beat — Roadmap del MVP

> Prioridades para llevar la primera sesión de práctica a una Surface con Windows.

## Completado

### Preparar la base de escritorio

La base de Astro-beat arranca en Windows con Bun, Tauri 2 y Vite con TypeScript. Pasaron las comprobaciones de Bun y el ejecutable de release abrió sin Vite. [Spec S0000](docs/programming/specs/archive/S0000.base-escritorio.spec.md).

### Abrir un MIDI y elegir una pista

El usuario ya puede abrir un archivo `.mid` local, elegir una pista de un archivo multipista y recibir un mensaje claro si la pista contiene notas simultáneas. [Spec S0001](docs/programming/specs/archive/S0001.abrir-midi.spec.md).

### Práctica visual con piano

La guía muestra las notas sobre sus teclas. Permite reproducir, pausar, reiniciar, ajustar la velocidad al 70 %, 90 % o 100 % y silenciar el piano. [Spec S0002](docs/programming/specs/archive/S0002.practica.spec.md).

## Ahora

### Validar y empaquetar el MVP

En Surface, el usuario confirmó que los controles táctiles funcionan bien y que pudo seguir la melodía con el teclado físico. Queda registrar la sincronía y la cadencia al 70 % y al 100 % según la [guía de prueba](docs/process/PRUEBA.txt) de [S0003](docs/programming/specs/S0003.surface.spec.md).

El [Brief](docs/product/product.brief.md#alcance) define los límites del MVP.
