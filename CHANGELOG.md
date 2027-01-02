# Astro-beat — Historial de cambios

> Novedades para quienes practican con Astro-beat y resultados de los objetivos del [ROADMAP](ROADMAP.md).

## 0.2.1 · 2027-01-02

- Astro-beat estrena el icono `Ab_` en su pantalla, en la ventana, en los accesos directos de Windows y en el instalador. Es más nítido en tamaños grandes.
- Al salir del editor de Mi repertorio, el foco del teclado vuelve al tema si sigue visible con el filtro actual.

## 0.2.0 · 2026-12-27

- Mi repertorio llega al canal estable con las funciones de la beta 1. Desde 0.1.0 puedes actualizar y elegir cuándo incorporar tu biblioteca.

## 0.2.0-beta.1 · 2026-12-27

- En Windows, Mi repertorio permite elegir una carpeta, reunir arreglos y versiones por tema y filtrar por favoritos o disponibilidad.
- Studio guarda versiones con mezcla y práctica independientes. Exportar MIDI crea una copia externa al usar una carpeta de repertorio.
- Puedes revisar los datos de 0.1.0 antes de copiarlos, localizar MIDI ausentes y conservar una edición aparte si el tema cambió en otro equipo.

## 0.1.0 · 2026-12-27

Primera versión estable para Windows x64. Puedes practicar el canon sin conexión o importar un MIDI, elegir una pista y ajustar la velocidad. Disponible con instalador por usuario y como ZIP portátil. Mantiene las funciones de la beta 14.

### Práctica en Windows y Surface

Una persona principiante puede abrir Astro-beat y seguir el canon sin instalar herramientas de desarrollo.

**Medida de éxito.** En un equipo Windows x64 con WebView2, la persona completa la práctica en las dos modalidades de distribución (2 de 2). Con el [instalador](docs/product/features/F0008.instalacion.feature) abre la aplicación desde Inicio. Con el ZIP la abre desde la carpeta extraída. En ambos casos sigue el canon hasta el final sin conexión.

El 27 de diciembre se publicó [Astro-beat 0.1.0](https://github.com/AlbertoBasalo/astro-beat/releases/tag/v0.1.0) y se verificaron las dos descargas y sus sumas SHA-256. El usuario confirmó que la actualización a 0.1.0 funcionó en Surface. También validó la práctica completa del canon sin conexión con la instalación limpia y el ZIP portátil (2 de 2).

Mantenemos la compilación, las pruebas y el empaquetado en GitHub Actions. La publicación de 0.1.0 tardó unos tres minutos y el flujo automatizado sirve como demostración de integración y entrega continuas.

**[B6](docs/PROGRAMMING.md#requisitos) cumplido.** El 22 de diciembre de 2026, el usuario confirmó los resultados de [SC0018](docs/product/features/F0003.surface.feature) en la [prueba en Surface](docs/process/surface.md) con la pantalla configurada a 60 Hz en ambas velocidades.

| Velocidad | Última lectura | Racha máxima bajo 55 fps | Sonido y llegada de las notas |
| --- | --- | --- | --- |
| 70 % | 60 fps | 0,0 s | Sincronizados |
| 100 % | 60 fps | 0,0 s | Sincronizados |

## 0.1.0-beta.14 · 2026-12-23

- Astro-beat sigue el tema claro u oscuro del sistema y carga la identidad 2027 de Alberto Basalo desde la web. Sin conexión usa las fuentes y los colores del sistema.

## 0.1.0-beta.13 · 2026-12-22

- El mezclador alinea el deslizador con las pistas. Los botones de auriculares, volumen, papelera y piano dejan más espacio para ver la música.

## 0.1.0-beta.12 · 2026-12-22

### Diseño

El usuario confirmó que el mezclador de la beta 12 responde bien al tacto en Surface.

- La biblioteca, el mezclador y la guía de práctica adoptan la identidad Atlántico Eléctrico. Los controles usan Inter y las notas se destacan en verde sobre el fondo oscuro.

## 0.1.0-beta.11 · 2026-12-21

### Cambios en el mezclador

- Cada pista de la mesa se controla con cuatro botones, **Solo**, **volumen**, **Excluir** y **En práctica**. Las filas más compactas dejan más espacio para la línea de tiempo.
- Pulsa el porcentaje para cambiar el volumen entre 0 %, 25 %, 50 %, 75 % y 100 %. El 0 % sustituye a **Silenciar**.
- Las mezclas anteriores conservan sus niveles hasta que los ajustes. Pulsa **Guardar mezcla** para recordar el volumen y las pistas de práctica.

## 0.1.0-beta.10 · 2026-12-21

- **Pistas** ocupa toda la ventana. La nueva línea de tiempo alinea las entradas y los silencios de todas las pistas. Una barra vertical marca la posición. Toca el gráfico para saltar a un pasaje.
- El margen izquierdo indica qué pistas suenan. El volumen ocupa menos espacio y muestra el porcentaje al ajustarlo.
- Marca **En práctica**, pulsa **Guardar mezcla** y vuelve a **Mis temas** para empezar a tocar.

## 0.1.0-beta.9 · 2026-12-21

- En **Pistas**, marca **En práctica** en la última columna para practicar cualquier pista con notas válidas, incluidos acordes, percusión y efectos. La guía ilumina las teclas simultáneas. Se conservan las selecciones anteriores.
- Durante **Mezcla** y **Solo**, una barra verde y un punto indican qué pistas están sonando. El resaltado sigue los silencios, los saltos y la pausa.
- Puedes personalizar las descargas sin recompilar. Guarda una copia de [repertorio.json](https://github.com/AlbertoBasalo/astro-beat/blob/v0.1.0-beta.9/repertorio.json) junto a `astro-beat.exe`, edítala y reinicia. Si hay errores, se recupera el catálogo incluido.

## 0.1.0-beta.8 · 2026-12-20

- Al pulsar **Excluir**, la fila se atenúa y la pista deja de sonar en la previsualización de la mezcla. Pulsa **Incluir** para recuperarla al volumen anterior.
- La casilla **En práctica** permite elegir qué pistas compatibles aparecen en el selector sin cambiar el acompañamiento. Pulsa **Guardar mezcla** para recordar la selección por tema.
- Si desmarcas todas las pistas, al abrir el tema vuelves al editor para elegir cuáles practicar.

## 0.1.0-beta.7 · 2026-12-20

- «Mis temas» muestra los 14 arreglos del repertorio antes de buscar. Filtra por título o artista y distingue los archivos locales de los que puedes descargar. También puedes conservar temas sin pistas compatibles.
- Abre «Pistas» junto a un tema local para escuchar cada pista desde su entrada y ver por qué algunas no admiten práctica. Ajusta el volumen, silencia pistas y guarda la mezcla para ese tema.
- Pulsa «Practicar» para seguir la guía con el acompañamiento. Usa «Excluir» y «Exportar MIDI» para crear una copia con los volúmenes ajustados y sin las pistas marcadas. El original se conserva.

## 0.1.0-beta.6 · 2026-12-20

- El selector muestra cuánto falta para la próxima nota de cada pista a la velocidad elegida. Indica «Ahora» si ya suena una nota y «Fin» si no quedan más.
- El buscador ofrece Oxygène Part 4, The Unknown Man, The Model y The Song of the Sun. Se retiran tres arreglos sin melodía principal practicable. Los MIDI que ya tienes se conservan.

## 0.1.0-beta.5 · 2026-12-20

- Instalador en español para tu cuenta de Windows, con acceso desde Inicio y acceso directo opcional en el escritorio. También puedes seguir usando el ZIP portátil.
- Los MIDI de formato 0 se separan por canal para practicar con acompañamiento. Esta mejora permite practicar The Song of the Sun.
- El buscador ofrece un arreglo por tema y conserva los archivos de tu biblioteca.

## 0.1.0-beta.4 · 2026-12-19

- Canon 3, de BitMidi, sustituye a Primer vuelo como tema incluido por defecto.

## 0.1.0-beta.3 · 2026-12-19

- La barra de la ventana muestra el tema y el artista durante la práctica. Al volver a Mis temas recupera el título Astro-beat.
- Canon 3 sustituye a Primer vuelo como tema incluido por defecto.

## 0.1.0-beta.2 · 2026-12-19

- El selector recomienda pistas para una mano e indica la dificultad estimada con colores. La percusión y los efectos siguen sonando como acompañamiento.
- La guía admite pequeños solapamientos de hasta 70 ms sin cambiar el audio.
- Tras silencios largos, una cuenta atrás azul y el brillo del teclado avisan de los tres últimos segundos.
- En Mis temas puedes buscar actualizaciones y decidir si instalarlas. Esta beta se instala a mano. A partir de ella podrás actualizar desde la aplicación sin sustituir tus temas ni tus preferencias.

## 0.1.0-beta.1 · 2026-12-19

### Añadido

- Aplicación portátil para Windows x64 con guía visual y teclado.
- Biblioteca de temas sin límite de ocho con acceso directo a la práctica en pausa.
- Configuración portátil con recuperación automática de la pista y la velocidad de cada tema.
- Cambio de pista durante la práctica con aviso de la próxima nota en los silencios largos.
- Sonidos MIDI o piano. Permite escuchar la melodía, el acompañamiento o ambos.
- Velocidades del 70 %, 90 % y 100 %, pausa y saltos de cinco segundos.
- Primer vuelo, una melodía de una sola pista para empezar con cinco teclas blancas.
