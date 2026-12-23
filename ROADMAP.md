# Astro-beat — Roadmap

## Ahora

### Practicar con la versión estable en Windows x64 desde el primer arranque

Una persona principiante puede abrir Astro-beat y seguir el canon sin instalar herramientas de desarrollo.

**Medida de éxito.** En un equipo Windows x64 con WebView2, la persona completa la práctica en las dos modalidades de distribución (2 de 2). Con el [instalador](docs/product/features/F0008.instalacion.feature) abre la aplicación desde Inicio. Con el ZIP la abre desde la carpeta extraída. En ambos casos sigue el canon hasta el final sin conexión.

**[B6](docs/programming/constraints.md) cumplido.** El 22 de diciembre de 2026, el usuario confirmó los resultados de [SC0018](docs/product/features/F0003.surface.feature) en la [prueba en Surface](docs/process/PRUEBA.txt) con la pantalla configurada a 60 Hz en ambas velocidades.

| Velocidad | Última lectura | Racha máxima bajo 55 fps | Sonido y llegada de las notas |
| --- | --- | --- | --- |
| 70 % | 60 fps | 0,0 s | Sincronizados |
| 100 % | 60 fps | 0,0 s | Sincronizados |

El usuario confirmó que el mezclador de la beta 12 responde bien al tacto en Surface. Verifica el instalador y el ZIP según el [Playbook](docs/process/process.playbook.md#release-portátil-en-windows).

Consulta las funciones disponibles en el [historial de cambios](CHANGELOG.md).

## Después

### Publicar desde un paquete local

Preparar y verificar el ZIP de Windows en el equipo local. Subir el paquete y su SHA-256 a GitHub sin recompilar en Actions. Mantener Actions para comprobar el tag y crear el borrador. Documentar el proceso para repetir la instalación en Surface.

### Incorporar la firma a las actualizaciones

La edición personal ya permite buscar versiones en GitHub, verificar la descarga con SHA-256 y actualizar Astro-beat conservando los temas y las preferencias. Queda configurar la firma de publicación.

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
