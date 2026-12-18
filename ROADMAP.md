# Astro-beat — Roadmap del MVP

> Prioridades para llevar la primera sesión de práctica a una Surface con Windows.

## Completado

### Preparar la base de escritorio

La base de Astro-beat arranca en Windows con Bun, Tauri 2 y Vite con TypeScript. Pasaron las comprobaciones de Bun y el ejecutable de release abrió sin Vite. [Spec S0000](docs/programming/specs/archive/S0000.base-escritorio.spec.md).

### Abrir un MIDI y elegir una pista

El usuario ya puede abrir un archivo `.mid` local, elegir una pista de un archivo multipista y recibir un mensaje claro si la pista contiene notas simultáneas. [Spec S0001](docs/programming/specs/archive/S0001.abrir-midi.spec.md).

### Práctica visual con piano

La guía muestra las notas sobre sus teclas. Permite reproducir, pausar, reiniciar, ajustar la velocidad del 25 % al 100 % y silenciar el piano. [Spec S0002](docs/programming/specs/archive/S0002.practica.spec.md).

## Ahora

### Validar y empaquetar el MVP

El usuario probó Astro-beat en Surface y confirmó que funciona bien. Queda documentar los resultados de la [guía de prueba](docs/process/PRUEBA.txt) de [S0003](docs/programming/specs/S0003.surface.spec.md). Seguir una melodía completa en un teclado físico y comprobar la sincronía del piano con la guía. Verificar los controles táctiles desde el atril y medir la animación frente al objetivo de 60 fps.

El [Brief](docs/product/product.brief.md#alcance) define los límites del MVP.
