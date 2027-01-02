# Astro-beat — Producto

> Este documento explica para quién es Astro-beat, qué hace y qué significa cada palabra. Es la sección Producto de [AGENTS](../AGENTS.md#producto).

## Usuarios

- **Principiante:** quiere tocar una melodía con una mano sin leer una partitura, porque le cuesta identificar la tecla y saber cuándo pulsarla.
- **Dónde practica:** con un teclado físico y una pantalla en el atril, por ejemplo una Surface con Windows en horizontal. El teclado no se conecta al ordenador.
- **Medida de éxito:** abre un MIDI local, elige una pista compatible y sigue la melodía hasta el final sin ayuda externa.
- **Alberto:** usa el proyecto también para demostrar cómo programa. Por eso importan una práctica cuidada, un código fácil de mantener y pruebas proporcionales al riesgo.

## Funciones

### Biblioteca y práctica

- **[Repertorio](product/features/F0010.repertorio.feature):** el usuario puede reunir sus temas en una carpeta, con arreglos, favoritos y versiones personales. En Windows, sin carpeta elegida se mantiene la biblioteca de 0.1.0. Consulta [Mi repertorio](product/repertorio.md).
- **[Biblioteca](product/features/F0001.abrir-midi.feature):** puede importar un MIDI, abrir un tema y retomarlo con sus ajustes. Un tema sin pistas compatibles también se puede guardar.
- **[Buscador](product/features/F0007.buscador.feature):** puede buscar por título o artista en la biblioteca y el catálogo local. Descargar un MIDI requiere conexión.
- **[Práctica](product/features/F0002.practica.feature):** puede seguir la guía, elegir pista y sonido, y tocar al 70 %, 90 % o 100 % de la velocidad.
- **[Surface](product/features/F0003.surface.feature):** puede practicar por tacto y consultar la cadencia.
- **[Editor](product/features/F0009.editor.feature):** puede preparar el acompañamiento y exportar una copia sin las pistas excluidas.
- **[Mezclador](product/features/F0011.mezclador.feature):** puede escuchar cada pista y ajustar su volumen.

### Ventana y distribución

- **[Título](product/features/F0006.titulo.feature):** puede ver en la ventana qué tema practica.
- **[Instalación](product/features/F0008.instalacion.feature):** puede instalar Astro-beat en su cuenta de Windows y conservar su biblioteca.
- **[Actualización](product/features/F0004.actualizacion.feature):** puede buscar e instalar una versión nueva desde Mi repertorio.
- **[Publicación](product/features/F0005.publicacion.feature):** Alberto puede publicar una versión para Windows con solo indicar su número.

### Alcance

- **Fuera del alcance:** la conexión de un teclado MIDI, los ejercicios de mano izquierda, las partituras, la puntuación, las cuentas y la búsqueda en un catálogo remoto.
- **Fuera del alcance:** un catálogo comercial de canciones protegidas. Cada usuario importa sus propios MIDI de procedencia lícita.
- **Previsto:** consulta el [ROADMAP](../ROADMAP.md).
- La [tabla de escenarios](product/features/pruebas.md) relaciona cada función con su código y sus pruebas.

## Dominio

Usa estos términos en la interfaz, los escenarios y el código.

### Mi repertorio

- **Repertorio:** la colección personal de temas. Su pantalla es Mi repertorio, que sustituye a Mis temas de la versión 0.1.0.
- **Catálogo:** los arreglos disponibles para descargar.
- **Tema:** una obra musical. Puede tener varios arreglos.
- **Arreglo:** una interpretación de un tema en un archivo MIDI.
- **Versión:** una adaptación personal de un arreglo.
- **Biblioteca:** los archivos MIDI que Astro-beat encuentra en la carpeta `midi/`.
- **Pista:** una secuencia de eventos dentro de un MIDI. Puede contener una melodía o varios sonidos simultáneos.
- **Pista compatible:** una pista con notas válidas que se puede practicar. Las pistas con acordes, percusión o efectos no se recomiendan, pero el usuario puede incluirlas desde el editor.

### Práctica

- **Nota:** un sonido con altura, inicio y duración. La altura determina la tecla.
- **Melodía:** la secuencia de notas que el usuario intenta tocar.
- **Guía visual:** el teclado en pantalla y las notas que caen hacia él.
- **Pista elegida:** la pista que el usuario sigue en la guía.
- **Acompañamiento:** las notas de las demás pistas.
- **Modo de escucha:** las pistas que suenan. Con «Todas las demás» suena el acompañamiento y la guía sigue en la pista elegida.
- **Sonido:** los instrumentos MIDI o el piano.
- **Posición:** el punto de reproducción, en segundos desde el inicio del tema.
- **Velocidad:** el porcentaje del tempo original. Al 70 %, la posición avanza siete segundos por cada diez.
- **Sesión:** empieza al abrir o reiniciar un tema. Termina al completarlo, reiniciarlo o volver a Mi repertorio.
