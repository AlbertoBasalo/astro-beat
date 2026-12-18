# Astro-beat — Roadmap del MVP

> Prioridades para llevar la primera sesión de práctica a una Surface con Windows.

## Completado

### Preparar la base de escritorio

La base de Astro-beat arranca en Windows con Bun, Tauri 2 y Vite con TypeScript. Pasaron las comprobaciones de Bun y el ejecutable de release abrió sin Vite. [Spec S0000](docs/programming/specs/archive/S0000.base-escritorio.spec.md).

## Ahora

### Abrir un MIDI y elegir una pista

El hito se cumple cuando el usuario puede abrir un archivo `.mid` local, elegir una pista de un archivo multipista y recibir un mensaje claro si la pista contiene notas simultáneas. [Spec S0001](docs/programming/specs/S0001.abrir-midi.spec.md).

## Siguiente

### Completar la práctica visual

Mostrar las notas sobre su tecla y añadir reproducción, pausa, reinicio y velocidad del 25 % al 100 %. El hito se cumple cuando se puede seguir una melodía completa en un teclado físico usando esos controles.

### Validar y empaquetar el MVP

Probar el paquete de Windows en una Surface en horizontal. Verificar los controles táctiles desde el atril y medir la animación frente al objetivo de 60 fps.

## Más adelante

### Decidir si se incorpora la escucha previa

Evaluar si oír la pista antes de tocar aporta valor a la sesión. El audio es opcional para el MVP y no condiciona el cierre de la práctica visual.

El [Brief](docs/product/product.brief.md#alcance) define los límites del MVP.
