# Mi repertorio

**Windows · [F0010](features/F0010.repertorio.feature).** La versión 0.1.0 conserva su formato y su pantalla Mis temas. El [ADR 4](../programming/ADR.md) establece la carpeta configurable. Sin carpeta seleccionada se mantiene la biblioteca anterior. En Ajustes · Repertorio se puede crear o abrir la carpeta y revisar la importación.

## Qué ve quien practica

Mi repertorio reúne lo que se puede tocar, editar o descargar. Una fila representa un tema. Al desplegarla se ven sus arreglos y, bajo cada uno, las versiones personales. El título de cada versión identifica qué se va a abrir. Una descarga disponible para otro arreglo sigue visible.

| Tema | Arreglo o versión | Estado en este equipo | Acción principal |
| --- | --- | --- | --- |
| Canon · Pachelbel | Piano · incluido | Disponible sin conexión | Practicar |
| | ↳ Mano derecha · personal | Disponible sin conexión | Practicar |
| | Orquesta · catálogo | Por descargar | Descargar |
| | Ensayo · importado | Sin pistas compatibles | Editar |

- Un buscador por título y artista combina el catálogo y los temas personales. Los filtros son Todos, En este equipo, Por descargar, Mis versiones y Favoritos. Se muestran primero los temas practicados por último uso y después los demás por título.
- **Practicar** retoma la última versión o arreglo practicable en este equipo. Si nunca se ha practicado, elige el primer arreglo local compatible. Si falta la última versión usada, ofrece las alternativas por nombre antes de cambiar. Si solo hay varias descargas, pide elegir el arreglo.
- **Descargar** incorpora el original una vez. Conserva el origen, los avisos de revisión del catálogo y los MIDI válidos sin pistas compatibles. Los fallos de red dejan intacto el repertorio.
- **Guardar como versión** crea un MIDI personal bajo su arreglo. **Guardar** actualiza únicamente esa versión. **Exportar MIDI** escribe una copia fuera del repertorio sin añadir otra fila. Eliminar una versión requiere confirmación. Si un original tiene versiones, se bloquea su eliminación y se explica el motivo.
- Un archivo solo en la nube puede requerir conexión aunque ya pertenezca al repertorio. Se muestra como pendiente de sincronización cuando el sistema lo indique. Si la causa es desconocida, se indica que no está disponible y se ofrece reintentar o localizarlo. Nunca se inicia otra descarga del catálogo por ese motivo.

## Elegir la carpeta

En Ajustes → Repertorio se muestra la ruta activa y se permite abrirla en el explorador. **Crear** inicializa una carpeta vacía. **Abrir** valida una existente antes de cambiar la ruta local. Cancelar o encontrar errores conserva la selección previa. Para trasladar el repertorio, cerrar la aplicación, copiar la carpeta completa y abrir la copia. Cambiar de carpeta no mueve ni borra datos.

Cada dispositivo instala Astro-beat por separado. Puede abrir una carpeta local, extraíble o sincronizada por OneDrive. La aplicación no necesita credenciales del proveedor. Para trabajar sin red se deben conservar localmente los JSON y MIDI necesarios. Si la carpeta deja de estar accesible, ofrecer reintentar o elegir otra sin crear un repertorio vacío en su lugar.

## Qué se guarda y dónde

| Lugar | Responsabilidad |
| --- | --- |
| Aplicación | Catálogo de descargas y muestra incluida. El catálogo puede cambiar con la aplicación. |
| Configuración de cada equipo | Ruta a la carpeta activa, velocidad inicial, sonido y modo de escucha. Nunca se comparten rutas absolutas. |
| Repertorio elegido | Identidad, originales, versiones, favoritos, ajustes de práctica y último uso de cada arreglo o versión. |

El formato mantiene los MIDI legibles fuera de Astro-beat. Un JSON por tema limita los conflictos entre equipos y permite copiar un tema completo. Abrir el repertorio implica leer los metadatos de sus carpetas. El índice de búsqueda se construye en memoria. Practicar un tema solo modifica su propio JSON.

~~~text
Repertorio/
  repertorio.json
  temas/
    canon/
      tema.json
      originales/
        piano.mid
      versiones/
        mano-derecha.mid
~~~

El fichero raíz identifica el formato y el repertorio. No enumera los temas. Las colecciones quedan para una ampliación posterior.

~~~json
{
  "schemaVersion": 1,
  "id": "rep-01",
  "nombre": "Mi repertorio"
}
~~~

Cada carpeta de tema es autónoma. Este ejemplo muestra una versión ya practicada y un original que aún no se ha abierto.

~~~json
{
  "schemaVersion": 1,
  "id": "tema-01",
  "titulo": "Canon",
  "artista": "Johann Pachelbel",
  "favorito": true,
  "arreglos": [
    {
      "id": "arr-01",
      "nombre": "Piano",
      "origen": "incluido",
      "archivo": "originales/piano.mid",
      "versiones": [
        {
          "id": "ver-01",
          "nombre": "Mano derecha",
          "archivo": "versiones/mano-derecha.mid",
          "practica": {
            "pista": 1,
            "velocidad": 70,
            "ultimoUso": "2026-12-27T18:30:00Z"
          }
        }
      ]
    }
  ]
}
~~~

### Reglas del formato

- Los JSON se guardan en UTF-8. Los identificadores son cadenas estables generadas al crear cada entidad. Cambiar nombres o mover la carpeta conserva los ID. El nombre de la carpeta es libre y debe ser válido en Windows.
- Cada tema tiene título, artista (puede quedar vacío), favorito y al menos un arreglo. Cada arreglo tiene un original y cero o más versiones. Cada versión pertenece al arreglo que la contiene. La primera entrega guarda MIDI completos. Las instrucciones de edición reversibles quedan fuera de esta entrega.
- El origen del arreglo es `incluido`, `catalogo`, `importado` o `desconocido` para datos antiguos. Las descargas conservan `catalogoId` y `paginaFuente`. El catálogo nuevo incluye un `id` estable por arreglo y un `obraId` común por obra para agrupar arreglos conocidos. Si una entrada desaparece, el tema local sigue funcionando.
- El bloque opcional `practica` pertenece tanto a originales como a versiones. Admite los campos de práctica de [temas.json](../programming/programming.blueprint.md#biblioteca-de-temas), incluidos nombre de pista y mezcla. El último uso se guarda en UTC. Sin ajustes propios se aplican los valores del equipo. No se guarda la disponibilidad local en datos compartidos.
- Las rutas de MIDI son relativas a la carpeta del tema, con separador `/`. Solo se aceptan archivos .mid dentro de la subcarpeta correspondiente. Se rechazan rutas absolutas, recorridos fuera de ella y enlaces que salgan del tema.
- Para detectar duplicados se compara el contenido de los originales mediante SHA-256. Un archivo idéntico con otro nombre remite al existente. Igual nombre con contenido diferente exige elegir entre un nuevo tema y otro arreglo. Nunca se fusionan temas solo por título o artista. Las versiones creadas expresamente conservan su identidad aunque coincidan sus notas.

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

Guardar primero en un temporal de la misma carpeta, validar y sustituir el JSON al final. Para una versión nueva, verificar su MIDI antes de publicar la referencia. Un error debe dejar legible el estado anterior. Respetar [B1, B2, B3 y B15](../programming/constraints.md).

Un servicio de sincronización puede recibir dos escrituras sin que un equipo haya visto la otra. La comprobación local no garantiza detectar todos los conflictos. La primera entrega no promete edición simultánea del mismo tema ni fusión automática.

## Detalles de Windows

La ruta activa se conserva en `carpeta.json` junto al ejecutable. En catálogos anteriores sin ID se utiliza la URL como identificador. Los originales nuevos conservan el nombre recibido en `original` y la huella en `sha256`. Los MIDI de cada versión tienen nombres independientes. Al retirar el último arreglo sin versiones, se mueve la carpeta del tema a `retirados/` dentro del repertorio.

Para revisar cambios del servicio de sincronización, usa **Reintentar**. Para recuperar un original ausente, elige **Localizar** y selecciona el MIDI correspondiente. La exportación requiere un nombre libre fuera de la carpeta activa.
