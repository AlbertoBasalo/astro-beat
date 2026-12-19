# Astro-beat — Brief

> Aprende a tocar melodías sencillas con una mano siguiendo notas que caen hacia un teclado en pantalla.

## Contexto

### Usuarios

Personas que empiezan a tocar el piano y tienen un teclado físico con el que practicar. La aplicación está pensada para una Surface con Windows colocada en horizontal como atril.

### Problema

Al empezar, identificar la tecla correcta y saber cuándo pulsarla son dos tareas que compiten por la atención. Una guía visual en movimiento permite anticipar ambas.

## Intención del producto

Que el usuario pueda seguir en la pantalla una melodía sencilla y tocarla en su propio teclado. La posición horizontal de cada nota indica la tecla y su llegada al teclado indica el momento de pulsarla.

### Medida de éxito

En una prueba de aceptación, una persona principiante abre un archivo MIDI local, elige una pista de melodía y la sigue hasta el final en su teclado físico usando la guía visual, sin instrucciones externas.

## Alcance

Consulta el [Roadmap](../../ROADMAP.md) para ver los hitos del MVP y las mejoras previstas para después.

### Incluido

- Mostrar los archivos `.mid` de la biblioteca por último uso y después los nuevos por título. Al elegir o importar un tema, abrir en pausa con la pista recordada o la primera compatible. Cambiar de pista durante la práctica sin perder la posición.
- Recordar la pista y la velocidad de cada tema. Conservar las preferencias de sonido, escucha y velocidad para temas nuevos al trasladar la carpeta portátil.
- Teclado dibujado en la parte inferior y notas que caen hacia la tecla correspondiente.
- Controles para reproducir, pausar, reiniciar en pausa, saltar cinco segundos hacia delante o atrás y ajustar la velocidad al 70 %, 90 % o 100 % del tempo original.
- Escuchar la pista elegida, las demás o todas con los instrumentos MIDI o con piano. Permitir silenciar el audio. La guía muestra solo la elegida.

### Fuera del alcance del MVP

- Conexión al teclado MIDI.
- Práctica de acordes, práctica con la mano izquierda y partitura.
- Puntuación, cuentas y catálogo online.

## Dominio

- Una **melodía** ordena notas en el tiempo.
- Cada **nota** tiene altura, instante de inicio y duración.
- Una **sesión de práctica** es un recorrido por una melodía desde su inicio hasta el final o hasta que el usuario la reinicia.

## Interfaz de usuario

La pantalla principal muestra los temas y permite importar MIDI. La pantalla de práctica muestra las notas sobre el teclado virtual y mantiene la relación entre cada nota y su tecla. En una Surface en horizontal, la selección de pista y los controles de reproducción deben poder usarse por tacto mientras el dispositivo está en el atril.

La interfaz sigue el [sistema de diseño](DESIGN.md), con fondo espacial azul noche, acentos azules y verdes y Audiowide para los títulos destacados.

## Comportamiento

Al reproducir la pista elegida, cada nota alcanza su tecla cuando toca pulsarla. La pausa conserva la posición y reiniciar vuelve al principio del tema. El ajuste de velocidad cambia el ritmo de caída. La sesión termina con la última nota válida del conjunto de pistas, aunque la melodía elegida acabe antes. El audio sigue la posición y la velocidad de la reproducción. Consulta los escenarios de [apertura](features/F0001.abrir-midi.feature), [práctica](features/F0002.practica.feature) y [Surface](features/F0003.surface.feature). Para nuevos escenarios usa la [plantilla Feature de AIDDbook](https://github.com/AIDDlabs/AIDDbook/blob/v0.9.7/examples/templates/docs/product/features/id.slug.feature).
