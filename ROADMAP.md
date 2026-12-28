# Astro-beat — Roadmap

> Consulta los resultados de objetivos cumplidos en el [historial de cambios](CHANGELOG.md).

## Ahora

### 1. Practicar con el mismo repertorio en el ordenador y la Surface

- **Medida.** Tras actualizar desde 0.1.0, abrir la misma carpeta de prueba en dos de dos equipos, recuperar los ajustes y practicar sin conexión. Comprobar que un cambio externo permite recargar o guardar una copia sin sobrescribirlo.
- **Función.** Validar [Mi repertorio](docs/product/repertorio.md) con [F0010](docs/product/features/F0010.repertorio.feature), en especial SC0054, SC0059 y SC0061, antes de trasladar datos personales.

## Después

### 1. Preparar versiones para una mano en Studio

**Por decidir.** ¿Qué transformaciones de [edición](docs/product/features/F0009.editor.feature) y [mezcla](docs/product/features/F0011.mezclador.feature) tendrán prioridad?

- Recortar fragmentos, transponer notas y octavas, y simplificar acordes y solapamientos para tocar con una mano.
- Conservar el MIDI original intacto. Permitir varias versiones de práctica de un mismo tema con distintos niveles de dificultad y exportarlas como copias.
- Valorar la edición visual de notas y la cuantización como opciones posteriores.

### 2. Ensayar pasajes en Play

**Por decidir.** ¿Qué controles de [práctica](docs/product/features/F0002.practica.feature) conviene incorporar primero?

- Repetir un fragmento entre dos posiciones y añadir un metrónomo sincronizado con el tempo.
- Valorar más velocidades de práctica y la elección de instrumentos virtuales.
- Integrar estas opciones con los modos de espera y corrección cuando se conecte un teclado MIDI.

## Más adelante

> [!NOTE]
> Estas propuestas se valorarán antes de decidir cuáles incorporar.

### Reconsiderar la publicación local si aumentan los tiempos de compilación

Evaluar si conviene trasladar la compilación, las pruebas y el empaquetado de GitHub Actions al equipo local.

### Firma opcional de las actualizaciones

Valorar la firma además de la comprobación SHA-256 sin exigir claves para publicar la edición personal.

### Simplificar la instalación en Windows

- Crear una página de descarga con un botón que apunte al instalador de la última versión disponible para Windows x64.
- Evaluar Microsoft Artifact Signing en GitHub Actions para firmar automáticamente el ejecutable y el instalador con Authenticode.

### Valorar versiones para macOS, Android e iOS

Evaluar la compilación y la instalación de Astro-beat en cada sistema. Comprobar la guía visual, el audio y los controles táctiles en móviles antes de decidir qué versiones publicar.

### Practicar con un teclado MIDI conectado por cable

Astro-beat comparará las notas que toques en el teclado físico con las de la pista elegida. Podrás elegir entre dos modos de práctica.

- **Espera.** La guía visual se detiene en cada nota hasta que pulses la tecla correcta.
- **Corrección.** La guía visual sigue a la velocidad elegida e indica qué notas tocaste mal, omitiste o tocaste fuera de tiempo.

### Tocar desde el ordenador

- **Ratón.** Haz clic en las teclas del piano en pantalla para tocar las notas.
- **Teclado del ordenador.** Usa las teclas habituales para tocar notas. La pantalla indicará qué tecla corresponde a cada nota.

### Evaluar las bibliotecas de Tone.js

Comparar dos alternativas independientes con la implementación actual antes de incorporar dependencias.

- [@tonejs/midi](https://github.com/Tonejs/Midi) para leer, editar y exportar MIDI. Compararlo con el lector y el exportador propios, incluidos cambios de tempo, formatos SMF 0 y 1 y conservación de eventos.
- [Tone.js](https://tonejs.github.io/) para secuenciar notas, gestionar tempo y bucles, sincronizar la guía y reproducir instrumentos. Compararlo con la planificación mediante Web Audio y WebAudio TinySynth. Tone.js no aporta por sí solo un banco General MIDI completo.
- Valorar calidad sonora, precisión temporal, consumo de recursos, tamaño del paquete, licencias y funcionamiento sin conexión en Surface. Conservar la compatibilidad con los formatos y datos actuales.
- Mantener la lógica de transformación y evaluación en TypeScript puro y encapsular el lector y el motor de audio en adaptadores si se incorporan estas bibliotecas. Registrar la decisión en el ADR solo tras comprobar sus ventajas.

### Comparar arreglos del repertorio personal

Ampliar Mis temas y el buscador existente para comparar arreglos de un mismo tema y preparar versiones mediante el editor. Antes de incorporar un tema, comprobar que una pista contiene la melodía principal y se puede tocar con una mano.

Mantener la biblioteca local y separada del código y de los paquetes publicados. Permitir que el usuario importe sus propios MIDI de procedencia lícita y conserve cada original y sus adaptaciones personales sin subirlos al repositorio ni a un servidor. Distribuir únicamente temas y sonidos cuya licencia lo permita; no crear un catálogo comercial propio de canciones protegidas.

### Generar un MIDI a partir de una partitura o una grabación

Si el usuario no encuentra un MIDI adecuado, podrá aportar una partitura o un archivo de audio. La IA transcribirá la melodía a una pista que se pueda tocar con una mano. Antes de guardarla en «Mis temas», el usuario podrá escuchar el resultado y comprobarlo en la guía visual.
