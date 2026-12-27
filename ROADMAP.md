# Astro-beat — Roadmap

## Completado

### Practicar con la versión estable en Windows x64 desde el primer arranque

Una persona principiante puede abrir Astro-beat y seguir el canon sin instalar herramientas de desarrollo.

**Medida de éxito.** En un equipo Windows x64 con WebView2, la persona completa la práctica en las dos modalidades de distribución (2 de 2). Con el [instalador](docs/product/features/F0008.instalacion.feature) abre la aplicación desde Inicio. Con el ZIP la abre desde la carpeta extraída. En ambos casos sigue el canon hasta el final sin conexión.

**[B6](docs/programming/constraints.md) cumplido.** El 22 de diciembre de 2026, el usuario confirmó los resultados de [SC0018](docs/product/features/F0003.surface.feature) en la [prueba en Surface](docs/process/PRUEBA.txt) con la pantalla configurada a 60 Hz en ambas velocidades.

| Velocidad | Última lectura | Racha máxima bajo 55 fps | Sonido y llegada de las notas |
| --- | --- | --- | --- |
| 70 % | 60 fps | 0,0 s | Sincronizados |
| 100 % | 60 fps | 0,0 s | Sincronizados |

El usuario confirmó que el mezclador de la beta 12 responde bien al tacto en Surface. El 27 de diciembre se publicó [Astro-beat 0.1.0](https://github.com/AlbertoBasalo/astro-beat/releases/tag/v0.1.0) y se verificaron las dos descargas y sus sumas SHA-256. El usuario confirmó que la actualización a 0.1.0 funcionó en Surface. También validó la práctica completa del canon sin conexión con la instalación limpia y el ZIP portátil (2 de 2).

Consulta las funciones disponibles en el [historial de cambios](CHANGELOG.md).

## Ahora

### Unificar el repertorio antes de ampliar Studio y Play

Consultar la [especificación de Mi repertorio](docs/product/repertorio.md) y sus [escenarios](docs/product/features/F0010.repertorio.feature).

Preparar una vista de Mi repertorio que relacione los arreglos incluidos, disponibles para descargar, descargados e importados con sus versiones editadas. Distinguir qué se puede abrir sin conexión.

Permitir que el ordenador y la Surface usen el mismo repertorio mediante una carpeta sincronizada. Definir cómo conservar los datos de ambas instalaciones y resolver cambios simultáneos antes de migrar.

### Ampliar el editor de temas (Studio)

Evolucionar el editor de pistas de [F0009](docs/product/features/F0009.editor.feature). Ya permite escuchar pistas por separado, ajustar la mezcla, elegir las pistas de práctica y exportar una copia MIDI sin las pistas excluidas.

- Recortar fragmentos, transponer notas y octavas, y simplificar acordes y solapamientos para tocar con una mano.
- Conservar el MIDI original intacto. Permitir varias versiones de práctica de un mismo tema con distintos niveles de dificultad y exportarlas como copias.
- Valorar la edición visual de notas y la cuantización como opciones posteriores.

### Ampliar la práctica musical (Play)

Evolucionar la [práctica actual](docs/product/features/F0002.practica.feature), que ya controla el tempo, la mezcla, el sonido y la guía visual.

- Repetir un fragmento entre dos posiciones y añadir un metrónomo sincronizado con el tempo.
- Valorar más velocidades de práctica y la elección de instrumentos virtuales.
- Integrar estas opciones con los modos de espera y corrección cuando se conecte un teclado MIDI.

## A futuro

### Reconsiderar la publicación local si aumentan los tiempos de compilación

Mantenemos la compilación, las pruebas y el empaquetado en GitHub Actions. La publicación de 0.1.0 tardó unos tres minutos y el flujo automatizado sirve como demostración de integración y entrega continuas.

### Firma opcional de las actualizaciones

La edición personal comprueba las descargas con SHA-256. Activar la firma queda como opción sin fecha ni compromiso de implementación. La versión estable puede publicarse sin configurar claves.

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

### Evaluar las bibliotecas de Tone.js

Comparar dos alternativas independientes con la implementación actual antes de incorporar dependencias.

- [@tonejs/midi](https://github.com/Tonejs/Midi) para leer, editar y exportar MIDI. Compararlo con el lector y el exportador propios, incluidos cambios de tempo, formatos SMF 0 y 1 y conservación de eventos.
- [Tone.js](https://tonejs.github.io/) para secuenciar notas, gestionar tempo y bucles, sincronizar la guía y reproducir instrumentos. Compararlo con la planificación mediante Web Audio y WebAudio TinySynth. Tone.js no aporta por sí solo un banco General MIDI completo.
- Valorar calidad sonora, precisión temporal, consumo de recursos, tamaño del paquete, licencias y funcionamiento sin conexión en Surface. Conservar la compatibilidad con los formatos y datos actuales.
- Mantener la lógica de transformación y evaluación en TypeScript puro y encapsular el lector y el motor de audio en adaptadores si se incorporan estas bibliotecas. Registrar la decisión en el ADR solo tras comprobar sus ventajas.

### Administrar el repertorio MIDI personal

Ampliar Mis temas y el buscador existente para comparar arreglos de un mismo tema y preparar versiones mediante el editor. Antes de incorporar un tema, comprobar que una pista contiene la melodía principal y se puede tocar con una mano.

Mantener la biblioteca local y separada del código y de los paquetes publicados. Permitir que el usuario importe sus propios MIDI de procedencia lícita y conserve cada original y sus adaptaciones personales sin subirlos al repositorio ni a un servidor. Distribuir únicamente temas y sonidos cuya licencia lo permita; no crear un catálogo comercial propio de canciones protegidas.

### Generar un MIDI a partir de una partitura o una grabación

Si el usuario no encuentra un MIDI adecuado, podrá aportar una partitura o un archivo de audio. La IA transcribirá la melodía a una pista que se pueda tocar con una mano. Antes de guardarla en «Mis temas», el usuario podrá escuchar el resultado y comprobarlo en la guía visual.
