# Qué se guarda y dónde

| Lugar | Responsabilidad |
| --- | --- |
| Aplicación | Catálogo de descargas y muestra incluida. El catálogo puede cambiar con la aplicación. |
| Configuración de cada equipo | Ruta a la carpeta activa, velocidad inicial, sonido y modo de escucha. Nunca se comparten rutas absolutas. |
| Repertorio elegido | Identidad, originales, versiones, favoritos, ajustes de práctica y último uso de cada arreglo o versión. |

El formato mantiene los MIDI legibles fuera de Astro-beat. Un JSON por tema limita los conflictos entre equipos y permite copiar un tema completo. Abrir el repertorio implica leer los metadatos de sus carpetas. El índice de búsqueda se construye en memoria. Practicar un tema solo modifica su propio JSON.

## Carpetas y ejemplos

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

## Reglas del formato

- Los JSON se guardan en UTF-8. Los identificadores son cadenas estables generadas al crear cada entidad. Cambiar nombres o mover la carpeta conserva los ID. El nombre de la carpeta es libre y debe ser válido en Windows.
- Cada tema tiene título, artista (puede quedar vacío), favorito y al menos un arreglo. Cada arreglo tiene un original y cero o más versiones. Cada versión pertenece al arreglo que la contiene. La primera entrega guarda MIDI completos. Las instrucciones de edición reversibles quedan fuera de esta entrega.
- El origen del arreglo es `incluido`, `catalogo`, `importado` o `desconocido` para datos antiguos. Las descargas conservan `catalogoId` y `paginaFuente`. El catálogo nuevo incluye un `id` estable por arreglo y un `obraId` común por obra para agrupar arreglos conocidos. Si una entrada desaparece, el tema local sigue funcionando.
- El bloque opcional `practica` pertenece tanto a originales como a versiones. Admite los campos de práctica de [temas.json](../programming/biblioteca.md#preferencias-e-historial), incluidos nombre de pista y mezcla. El último uso se guarda en UTC. Sin ajustes propios se aplican los valores del equipo. No se guarda la disponibilidad local en datos compartidos.
- Las rutas de MIDI son relativas a la carpeta del tema, con separador `/`. Solo se aceptan archivos .mid dentro de la subcarpeta correspondiente. Se rechazan rutas absolutas, recorridos fuera de ella y enlaces que salgan del tema.
- Para detectar duplicados se compara el contenido de los originales mediante SHA-256. Un archivo idéntico con otro nombre remite al existente. Igual nombre con contenido diferente exige elegir entre un nuevo tema y otro arreglo. Nunca se fusionan temas solo por título o artista. Las versiones creadas expresamente conservan su identidad aunque coincidan sus notas.
