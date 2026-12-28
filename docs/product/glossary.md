# Astro-beat — Glosario

> Usa estos términos en la interfaz, los escenarios de aceptación y la documentación de producto.

Consulta el [Brief](product.brief.md) para el contexto de producto.

## Mi repertorio

En [Mi repertorio](repertorio.md), el **repertorio** es la colección personal. El **catálogo** ofrece arreglos para descargar. Un **tema** es la obra musical, un **arreglo** es una interpretación en MIDI y una **versión** es una adaptación personal de un arreglo. La pantalla Mi repertorio sustituye a Mis temas.

## Biblioteca

### Tema

Una pieza musical que Astro-beat abre desde un archivo MIDI. Un tema puede contener varias pistas.

### Mis temas (0.1.0)

La pantalla que muestra los temas de la biblioteca local y permite importar otros archivos MIDI.

### Biblioteca

El conjunto de archivos MIDI que Astro-beat encuentra en la carpeta `midi/`.

### Pista

Una secuencia de eventos musicales dentro de un archivo MIDI. Una pista puede contener una melodía o varios sonidos simultáneos.

### Pista compatible

Una pista con notas válidas que el usuario puede elegir para practicar.
Las notas se solapan si una empieza antes de que termine la anterior.
La guía puede acortar finales hasta 70 ms para separar notas consecutivas. Las pistas con acordes, percusión o efectos no se recomiendan automáticamente. El usuario puede incluirlas en la práctica desde el editor.

Por ejemplo, una pista con acordes puede sonar como acompañamiento o seleccionarse manualmente para [practicar](features/F0009.editor.feature).

## Práctica

### Nota

Un sonido con una altura, un instante de inicio y una duración. La altura determina qué tecla muestra la guía.

### Melodía

La secuencia de notas que el usuario intenta tocar.

### Guía visual

El teclado en pantalla y las notas que caen hacia él. Cada nota indica qué tecla pulsar y cuándo hacerlo.

### Pista elegida

La pista que el usuario sigue en la guía visual.

### Acompañamiento

Las notas de las demás pistas que Astro-beat puede reproducir junto a la melodía.

### Modo de escucha

La selección de pistas que suenan durante la práctica. El usuario también puede silenciarlas todas.

Por ejemplo, con «Todas las demás» suena el acompañamiento y la guía sigue mostrando la pista elegida.

### Sonido

La opción que determina si Astro-beat reproduce las notas con los instrumentos MIDI o con piano.

### Posición

El punto de reproducción, en segundos desde el inicio del tema.

### Velocidad

El porcentaje del tempo original que aplica Astro-beat al reproducir un tema.

Por ejemplo, al 70 % la posición avanza siete segundos por cada diez segundos de reproducción.

### Sesión de práctica

La sesión empieza al abrir o reiniciar un tema. Termina al completar el tema, reiniciarlo o volver a Mi repertorio.
