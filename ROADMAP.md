# Astro-beat — Roadmap

> Prioridades para completar el MVP en Surface y ampliar las formas de encontrar y preparar melodías para practicar.

## Completado

### Preparar la base de escritorio

La base de Astro-beat arranca en Windows con Bun, Tauri 2 y Vite con TypeScript. Pasaron las comprobaciones de Bun y el ejecutable de release abrió sin Vite. [Spec S0000](docs/programming/specs/archive/S0000.base-escritorio.spec.md).

### Abrir un MIDI y elegir una pista

El usuario ya puede abrir un archivo `.mid` local, elegir una pista de un archivo multipista y recibir un mensaje claro si la pista contiene notas simultáneas. [Spec S0001](docs/programming/specs/archive/S0001.abrir-midi.spec.md).

### Práctica visual con piano

La guía muestra las notas sobre sus teclas. Permite reproducir, pausar, reiniciar, ajustar la velocidad al 70 %, 90 % o 100 % y silenciar el piano. [Spec S0002](docs/programming/specs/archive/S0002.practica.spec.md).

### Controlar la práctica y comparar pistas

La [barra lateral](docs/programming/specs/archive/S0004.barra.spec.md) permite saltar cinco segundos y ajustar la velocidad. Se puede [cambiar de pista](docs/programming/specs/archive/S0009.cambio-pista.spec.md) sin perder el punto de ensayo, [escuchar el acompañamiento](docs/programming/specs/archive/S0006.escucha.spec.md) y alternar entre [instrumentos MIDI y piano](docs/programming/specs/archive/S0007.sintetizador.spec.md).

### Retomar un tema en otro equipo

[Mis temas](docs/programming/specs/archive/S0011.biblioteca.spec.md) amplía el [historial inicial](docs/programming/specs/archive/S0005.temas.spec.md) a todos los MIDI de la carpeta. La [configuración portátil](docs/programming/specs/archive/S0010.configuracion.spec.md) conserva la pista y la velocidad de cada tema al copiar la carpeta completa.

## Ahora

### Publicar desde un paquete local

Preparar y verificar el ZIP de Windows en el equipo local. Subir el paquete y su SHA-256 a GitHub Release sin recompilar en Actions. Mantener Actions para comprobar el tag y crear el borrador, y documentar el proceso para que la instalación en Surface sea repetible.

### Validar y empaquetar el MVP

En Surface, el usuario confirmó que los controles táctiles funcionan bien y que pudo seguir la melodía con el teclado físico. Queda registrar la sincronía y la cadencia al 70 % y al 100 % según la [guía de prueba](docs/process/PRUEBA.txt) de [S0003](docs/programming/specs/S0003.surface.spec.md).

La [beta para Windows x64](https://github.com/AlbertoBasalo/astro-beat/releases/tag/v0.1.0-beta.3) ya está publicada según [S0008](docs/programming/specs/S0008.release.spec.md). Falta registrar la sincronía y la cadencia antes de publicar la versión estable. Los temas opcionales se descargan desde el buscador o desde el [repertorio](README.md#temas-midi).

El [Brief](docs/product/product.brief.md#alcance) define los límites del MVP.

## Después del MVP

### Buscar archivos MIDI por título o artista

En desarrollo, el buscador de Mis temas consulta la biblioteca y un [repertorio seleccionado](repertorio.json) por título o artista. El catálogo se edita en el proyecto y se incluye al compilar. Cada descarga conserva su fuente y se valida antes de importarla. Queda poder editar el catálogo de la carpeta portátil sin recompilar.

### Actualizar Astro-beat sin perder temas ni preferencias

La edición personal permite buscar versiones en GitHub desde Mis temas y verificar la descarga con SHA-256. La actualización entre las betas 2 y 3 se probó en Surface. Queda configurar la firma de publicación.

## A futuro

### Generar un MIDI a partir de una partitura o una grabación

Si el usuario no encuentra un MIDI adecuado, podrá aportar una partitura o un archivo de audio. La IA transcribirá la melodía a una pista que se pueda tocar con una mano. Antes de guardarla en «Mis temas», el usuario podrá escuchar el resultado y comprobarlo en la guía visual.
