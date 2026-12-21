# Astro-beat — Roadmap

> Prioridades para completar el MVP y ampliar las formas de encontrar, preparar y practicar melodías.

## MVP

> [!IMPORTANT]
> La prioridad actual es completar la validación para publicar la versión estable. Ya puedes probar la [beta para Windows x64](https://github.com/AlbertoBasalo/astro-beat/releases).

### Disponible en la beta

- **Aplicación de escritorio.** La [base de Windows](docs/programming/specs/archive/S0000.base-escritorio.spec.md) funciona con Tauri, Vite y TypeScript. El ejecutable abre sin el servidor de desarrollo.
- **Biblioteca MIDI.** Puedes [abrir un archivo local y elegir una pista compatible](docs/programming/specs/archive/S0001.abrir-midi.spec.md). [Mis temas](docs/programming/specs/archive/S0011.biblioteca.spec.md) muestra los archivos de la carpeta `midi/` y permite retomar la práctica desde el [historial](docs/programming/specs/archive/S0005.temas.spec.md).
- **Guía visual.** Puedes [practicar al 70 %, 90 % o 100 %](docs/programming/specs/archive/S0002.practica.spec.md), pausar, reiniciar, [saltar cinco segundos](docs/programming/specs/archive/S0004.barra.spec.md) y [cambiar de pista](docs/programming/specs/archive/S0009.cambio-pista.spec.md) desde la posición actual.
- **Sonido.** Puedes [escuchar el acompañamiento](docs/programming/specs/archive/S0006.escucha.spec.md), silenciar el audio y alternar entre [los instrumentos MIDI y el piano](docs/programming/specs/archive/S0007.sintetizador.spec.md).
- **Configuración portátil.** Al copiar la carpeta completa, puedes [llevarte los temas, la pista elegida y la velocidad](docs/programming/specs/archive/S0010.configuracion.spec.md).

### Instalación en Windows · beta 5

El instalador en español añade Astro-beat a Inicio y permite crear un acceso directo en el escritorio. El ZIP portátil sigue disponible como alternativa. El usuario ha dado el visto bueno a la instalación y la actualización en Surface con la beta 8.

### Validar y empaquetar el MVP

Las pruebas confirmaron que los controles táctiles funcionan y que la guía permite seguir la melodía con el teclado físico. Queda registrar la sincronía y la cadencia al 70 % y al 100 % según la [guía de prueba](docs/process/PRUEBA.txt) de [S0003](docs/programming/specs/S0003.surface.spec.md).

Tras la validación, se preparará el [paquete estable para Windows x64](docs/programming/specs/S0008.release.spec.md).

El [Brief](docs/product/product.brief.md#alcance) define los límites del MVP.

### Repertorio y editor · beta 7

El [visor del repertorio](docs/programming/specs/archive/S0020.repertorio.spec.md) muestra los temas antes de buscar. El [editor de pistas](docs/programming/specs/archive/S0021.editor.spec.md) permite escuchar cada pista, guardar la mezcla, practicar con acompañamiento y exportar una copia MIDI.

### Selección de pistas · beta 8

El [editor](docs/programming/specs/archive/S0022.pistas-practica.spec.md) permite guardar qué pistas practicar y previsualizar la mezcla sin las pistas excluidas.

### Repertorio portátil y mezclador · beta 9

Puedes [editar el repertorio de Windows](repertorio.json) sin recompilar. La aplicación conserva el catálogo incluido como respaldo. El mezclador señala las pistas que suenan y permite [practicar cualquier pista con notas válidas](docs/programming/specs/archive/S0024.mezclador.spec.md).

## Próximamente

### Publicar desde un paquete local

Preparar y verificar el ZIP de Windows en el equipo local. Subir el paquete y su SHA-256 a GitHub sin recompilar en Actions. Mantener Actions para comprobar el tag y crear el borrador. Documentar el proceso para repetir la instalación en Surface.

### Incorporar la firma a las actualizaciones

La edición personal ya permite buscar versiones en GitHub, verificar la descarga con SHA-256 y actualizar Astro-beat conservando los temas y las preferencias. Queda configurar la firma de publicación.

### Línea de tiempo · beta 10

El [mezclador](docs/programming/specs/archive/S0027.linea-tiempo.spec.md) muestra la actividad de todas las pistas con una barra de posición común. Puedes tocar el gráfico para cambiar la posición de escucha.

## A futuro

### Simplificar la instalación en Windows

- Crear una página de descarga con un botón que apunte al instalador de la última versión disponible para Windows x64.
- Evaluar Microsoft Artifact Signing en GitHub Actions para firmar automáticamente el ejecutable y el instalador con Authenticode.

> [!NOTE]
> Estas propuestas se valorarán antes de decidir cuáles incorporar.

### Valorar versiones para macOS, Android e iOS

Evaluar la compilación y la instalación de Astro-beat en cada sistema. Comprobar la guía visual, el audio y los controles táctiles en móviles antes de decidir qué versiones publicar.

### Practicar con un teclado MIDI conectado por cable

Astro-beat comparará las notas que toques en el teclado físico con las de la pista elegida. Podrás elegir entre dos modos de práctica.

- **Espera.** La guía visual se detiene en cada nota hasta que pulses la tecla correcta.
- **Corrección.** La guía visual sigue a la velocidad elegida e indica qué notas tocaste mal, omitiste o tocaste fuera de tiempo.

### Tocar desde el ordenador

- **Ratón.** Haz clic en las teclas del piano en pantalla para tocar las notas.
- **Teclado del ordenador.** Usa las teclas habituales para tocar notas. La pantalla indicará qué tecla corresponde a cada nota.

### Administrar el repertorio MIDI

Crear una herramienta de administración para buscar archivos MIDI por título o artista, comparar arreglos y escuchar cada pista por separado. Antes de incorporar un tema al repertorio, comprobar que una pista contiene la melodía principal y se puede tocar con una mano. Valorar si es viable editar las pistas y las notas en una copia del archivo original.

### Generar un MIDI a partir de una partitura o una grabación

Si el usuario no encuentra un MIDI adecuado, podrá aportar una partitura o un archivo de audio. La IA transcribirá la melodía a una pista que se pueda tocar con una mano. Antes de guardarla en «Mis temas», el usuario podrá escuchar el resultado y comprobarlo en la guía visual.
