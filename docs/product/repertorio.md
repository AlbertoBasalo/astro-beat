# Mi repertorio

**Windows · [F0010](features/F0010.repertorio.feature).** La versión 0.1.0 conserva su formato y su pantalla Mis temas. El [ADR 4](../PROGRAMMING.md#decisiones) establece la carpeta configurable. Sin carpeta seleccionada se mantiene la biblioteca anterior. En Ajustes · Repertorio se puede crear o abrir la carpeta y revisar la importación.

## Qué ve quien practica

Cada tema agrupa sus arreglos y versiones personales.
Consulta las [filas y acciones de Mi repertorio](repertorio.acciones.md).

## Elegir la carpeta

En Ajustes → Repertorio se muestra la ruta activa y se permite abrirla en el explorador. **Crear** inicializa una carpeta vacía. **Abrir** valida una existente antes de cambiar la ruta local. Cancelar o encontrar errores conserva la selección previa. Para trasladar el repertorio, cerrar la aplicación, copiar la carpeta completa y abrir la copia. Cambiar de carpeta no mueve ni borra datos.

Cada dispositivo instala Astro-beat por separado. Puede abrir una carpeta local, extraíble o sincronizada por OneDrive. La aplicación no necesita credenciales del proveedor. Para trabajar sin red se deben conservar localmente los JSON y MIDI necesarios. Si la carpeta deja de estar accesible, ofrecer reintentar o elegir otra sin crear un repertorio vacío en su lugar.

## Qué se guarda y dónde

Cada equipo guarda su configuración y cada tema conserva sus propios MIDI y ajustes.
Consulta el [formato del repertorio](repertorio.formato.md).

## Convivencia con 0.1.0

El actual `repertorio.json` junto al ejecutable describe descargas. El nuevo `repertorio.json` vive en la carpeta elegida y describe la colección personal. Para distinguirlos se comprueban ubicación y estructura. La aplicación usa `catalogo.json` para personalizar las descargas, mantiene la lectura del catálogo antiguo si falta el nuevo y conserva la recuperación del catálogo incluido ante datos inválidos. Nunca convierte el catálogo antiguo en datos personales.

1. Mostrar una vista previa de los MIDI de `midi/`, su historial en `temas.json`, duplicados y entradas sin archivo. Mantener `config.json` en cada equipo. Identificar el canon incluido por contenido.
2. Con autorización, copiar los originales y trasladar los ajustes al destino elegido. Si se desconoce el origen de una copia editada, conservarla por separado y ofrecer vincularla manualmente. Un nombre parecido no prueba parentesco.
3. Verificar los bytes copiados y volver a leer los JSON antes de activar la carpeta. Conservar los archivos anteriores para poder volver atrás. Una interrupción permite reintentar sin duplicar lo ya verificado.
4. En el segundo equipo, abrir el repertorio sincronizado. Ofrecer incorporar los temas locales que falten. Si el mismo MIDI tiene ajustes distintos, mostrar las dos opciones antes de sustituirlos. Una actualización de la aplicación nunca repite la importación.

## Conflictos y recuperación

| Situación | Respuesta |
| --- | --- |
| Se copia una carpeta de tema completa | Al volver a leer, incorporarla si es válida. Si su ID coincide y el contenido difiere, ofrecer conservar ambas con nuevos ID para la copia. |
| Aparece un MIDI suelto en la raíz o en una carpeta de tema | Mostrarlo para importar o vincular. No moverlo automáticamente. |
| Falta un MIDI registrado | Mantener su ficha y ajustes. Permitir localizarlo. No borrar sus versiones. |
| Falta o falla un JSON | Conservar el archivo dañado y los MIDI. Si falla un tema, los demás siguen disponibles. Ofrecer recuperar en una copia los datos que puedan deducirse. Favoritos, ajustes y relaciones pueden perderse. |
| Esquema más reciente | Avisar y bloquear la escritura del documento afectado. No intentar rebajarlo de versión. |
| Dos equipos cambian el mismo tema | Si el archivo cambió desde su lectura, detener el guardado y ofrecer recargar o guardar los cambios en una copia independiente. Si aparecen copias en conflicto, mostrarlas para revisión. |

Guardar primero en un temporal de la misma carpeta, validar y sustituir el JSON al final. Para una versión nueva, verificar su MIDI antes de publicar la referencia. Un error debe dejar legible el estado anterior. Respetar [B1, B2, B3 y B15](../PROGRAMMING.md#requisitos).

Un servicio de sincronización puede recibir dos escrituras sin que un equipo haya visto la otra. La comprobación local no garantiza detectar todos los conflictos. La primera entrega no promete edición simultánea del mismo tema ni fusión automática.

## Detalles de Windows

La ruta activa se conserva en `carpeta.json` junto al ejecutable. En catálogos anteriores sin ID se utiliza la URL como identificador. Los originales nuevos conservan el nombre recibido en `original` y la huella en `sha256`. Los MIDI de cada versión tienen nombres independientes. Al retirar el último arreglo sin versiones, se mueve la carpeta del tema a `retirados/` dentro del repertorio.

Para revisar cambios del servicio de sincronización, usa **Reintentar**. Para recuperar un original ausente, elige **Localizar** y selecciona el MIDI correspondiente. La exportación requiere un nombre libre fuera de la carpeta activa.
