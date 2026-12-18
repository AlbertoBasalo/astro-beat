# Astro-beat — Roadmap del MVP

> Prioridades para llevar la primera sesión de práctica a una Surface con Windows.

## Completado

### Preparar la base de escritorio

La base de Astro-beat arranca en Windows con Bun, Tauri 2 y Vite con TypeScript. Pasaron las comprobaciones de Bun y el ejecutable de release abrió sin Vite. [Spec S0000](docs/programming/specs/archive/S0000.base-escritorio.spec.md).

### Abrir un MIDI y elegir una pista

El usuario ya puede abrir un archivo `.mid` local, elegir una pista de un archivo multipista y recibir un mensaje claro si la pista contiene notas simultáneas. [Spec S0001](docs/programming/specs/archive/S0001.abrir-midi.spec.md).

## Ahora

### Completar la práctica visual

[S0002](docs/programming/specs/S0002.practica.spec.md). Incorporar piano con silencio. Mostrar las notas sobre su tecla y añadir reproducción, pausa, reinicio y velocidad del 25 % al 100 %. El hito se cumple cuando se puede seguir una melodía completa en un teclado físico usando esos controles.

## Siguiente

### Validar y empaquetar el MVP

Probar el paquete de Windows en una Surface en horizontal. Verificar los controles táctiles desde el atril y medir la animación frente al objetivo de 60 fps.

El [Brief](docs/product/product.brief.md#alcance) define los límites del MVP.
