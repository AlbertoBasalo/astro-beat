# Astro-beat — Brief

> Astro-beat ayuda a principiantes a tocar una melodía con una mano en un teclado físico.

La guía muestra qué teclas pulsar y cuándo. El usuario sigue las notas en pantalla sin conectar el teclado al equipo.

## Contexto

Astro-beat es un proyecto personal de código abierto que también sirve para demostrar capacidades de programación. Priorizamos una experiencia de práctica cuidada, código fácil de mantener y pruebas proporcionales al riesgo de cada cambio.

### Usuarios

Principiantes que practican con un teclado físico y una pantalla en el atril.

### Problema

Quien empieza a tocar el piano necesita identificar la tecla y saber cuándo pulsarla.
Una Surface con Windows en posición horizontal sirve de atril.
La pantalla muestra las notas que caen hacia un teclado virtual.

### Intención del producto

El usuario anticipa la siguiente nota y toca sin leer una partitura.

### Medida de éxito

Una persona principiante abre un archivo MIDI local y elige una pista compatible.
Sigue la melodía hasta el final en su teclado físico sin ayuda externa.

## Comportamiento

Los escenarios de las [Features](features/README.md) definen lo que el usuario puede hacer y observar.

### Biblioteca y práctica

- [Repertorio](features/F0010.repertorio.feature) para gestionar carpetas, arreglos, favoritos y versiones personales.
- [Biblioteca](features/F0001.abrir-midi.feature) para descubrir, abrir y retomar temas.
- [Práctica](features/F0002.practica.feature) para seguir la guía y controlar el sonido.
- [Surface](features/F0003.surface.feature) para practicar por tacto y consultar la cadencia.
- [Editor](features/F0009.editor.feature) para preparar el acompañamiento de cada tema.
- [Mezclador](features/F0011.mezclador.feature) para escuchar pistas y controlar la mezcla.
- [Buscador](features/F0007.buscador.feature) para localizar temas de la biblioteca y del repertorio por título o artista.

### Ventana y distribución

- [Actualización](features/F0004.actualizacion.feature) para buscar e instalar versiones desde Mi repertorio.
- [Publicación](features/F0005.publicacion.feature) para preparar el borrador de una versión para Windows.
- [Instalación](features/F0008.instalacion.feature) por usuario con acceso desde Inicio y conservación de la biblioteca.
- [Título de la ventana](features/F0006.titulo.feature) para identificar el tema durante la práctica.

Las restricciones comunes están en el [Blueprint](../programming/programming.blueprint.md#requisitos).

## Mi repertorio en Windows

[Mi repertorio](repertorio.md) reúne los arreglos y las versiones personales en una carpeta configurable. Los [escenarios F0010](features/F0010.repertorio.feature) describen la migración, la práctica y la recuperación. Sin seleccionar carpeta se mantiene el almacenamiento de 0.1.0.

## Alcance

### Incluido en el MVP

- **Biblioteca** — Mi repertorio permite importar archivos `.mid` y filtrar la biblioteca y las descargas disponibles por título o artista. En Windows se puede personalizar el repertorio con un archivo junto al ejecutable. Los arreglos sin pistas compatibles se pueden guardar para más adelante. Muestra primero los temas por último uso y después los nuevos por título.
- **Editor de pistas** — El usuario puede escuchar cada pista, identificar las pistas que suenan, incluir cualquier pista con notas válidas en el selector, ajustar la mezcla y exportar una copia MIDI sin las pistas excluidas.
- **Práctica** — Cada tema se abre en pausa con la última pista elegida si sigue siendo compatible. En otro caso se propone la más fácil para una mano.
- **Controles** — El usuario puede reproducir, pausar, reiniciar y saltar cinco segundos en ambos sentidos. Puede practicar al 70 %, 90 % o 100 % del tempo original.
- **Sonido** — El usuario puede escuchar la pista elegida, las demás o todas. Puede usar los instrumentos MIDI o el piano y silenciar el audio.
- **Portabilidad** — La carpeta portátil conserva los temas, la pista y la velocidad de cada tema. También conserva las preferencias generales de sonido, escucha y velocidad.

### Biblioteca personal y distribución

Mantener la biblioteca local y separada del código y de los paquetes publicados. Permitir que el usuario importe sus propios MIDI de procedencia lícita y conserve cada original y sus adaptaciones personales sin subirlos al repositorio ni a un servidor. Distribuir únicamente temas y sonidos cuya licencia lo permita; no crear un catálogo comercial propio de canciones protegidas.

### Fuera del alcance del MVP

El MVP excluye la conexión al teclado MIDI y los ejercicios específicos de mano izquierda.
También excluye las partituras, la puntuación, las cuentas y la búsqueda en un catálogo remoto.
El [buscador](features/F0007.buscador.feature) consulta la biblioteca y un repertorio local. Descargar un MIDI requiere conexión. Una vez guardado, el tema se puede abrir sin red.
El [Roadmap](../../ROADMAP.md) recoge las prioridades posteriores.

## Dominio

Usa el [glosario](glossary.md) para nombrar los elementos de la biblioteca y de la práctica.

## Interfaz de usuario

El usuario debe poder elegir la pista y controlar la reproducción por tacto.
Aplica el [sistema de diseño](DESIGN.md) a Mi repertorio, al mezclador y a la práctica.
