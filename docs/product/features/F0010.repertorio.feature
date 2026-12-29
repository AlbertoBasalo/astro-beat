# language: es
# Alcance: [Funciones](../../PRODUCT.md#funciones). Detalle: [Mi repertorio](../repertorio.md)
@F0010
Característica: Gestionar un repertorio personal independiente de la instalación

  @SC0054
  Escenario: Abrir el mismo repertorio desde dos rutas
    Dado que creé un repertorio en el ordenador y guardé un tema como favorito
    Y la carpeta se sincronizó en otra ruta de la Surface
    Cuando abro esa carpeta en la Surface y reinicio la aplicación sin conexión
    Entonces veo el favorito y puedo practicar el MIDI disponible en el dispositivo
    Y cada equipo conserva su ruta y su configuración de sonido

  @SC0055
  Escenario: Perder acceso a la carpeta
    Dado que mi repertorio está en una unidad extraíble
    Cuando inicio la aplicación sin esa unidad y cancelo la selección de otra carpeta
    Entonces puedo reintentar sin perder la ruta ni crear un repertorio vacío

  @SC0056
  Escenario: Distinguir arreglos y versiones en una búsqueda
    Dado un tema con un arreglo descargado, una versión personal y otro arreglo por descargar
    Cuando busco por artista
    Entonces veo una fila con los dos arreglos y la versión bajo su original
    Y solo el segundo arreglo ofrece descargar
    Y al filtrar por Mis versiones puedo practicar la versión personal

  @SC0057
  Escenario: Incorporar un MIDI repetido
    Dado un original con ajustes de práctica guardados
    Cuando importo los mismos bytes con otro nombre
    Entonces se abre la ficha existente sin duplicar ni perder ajustes
    Cuando importo otros bytes con el nombre original
    Entonces puedo elegir otro arreglo o un tema independiente sin sobrescribir el original

  @SC0058
  Escenario: Practicar una adaptación
    Dado que he guardado una versión desde Studio
    Cuando practico esa versión al 70 % y vuelvo a abrir el tema
    Entonces retomo esa versión al 70 % sin cambiar el MIDI ni los ajustes del original
    Y exportar una copia externa no añade otra versión

  @SC0059
  Escenario: Incorporar una instalación anterior dos veces
    Dado un catálogo personalizado de 0.1.0, un MIDI con mezcla y una copia de origen desconocido
    Cuando reviso la vista previa, autorizo la migración y vuelvo a iniciarla
    Entonces conservo cada MIDI una sola vez y se mantiene la mezcla
    Y la copia queda separada y el catálogo sigue disponible para buscar
    Y los archivos anteriores siguen intactos

  @SC0060
  Escenario: Recuperar un tema dañado
    Dado que un tema tiene un JSON ilegible y otro carece de un MIDI registrado
    Cuando abro el repertorio
    Entonces puedo practicar los demás temas y localizar el MIDI que falta
    Y puedo recuperar los MIDI del tema dañado en una copia sin sobrescribir el JSON

  @SC0061
  Escenario: Detectar un cambio externo
    Dado que abrí un tema y otro equipo sincronizó cambios en ese mismo tema
    Cuando intento guardar mi edición
    Entonces puedo recargar o conservar mi edición en una copia
    Y los cambios recibidos permanecen intactos

  @SC0062
  Escenario: Copiar un tema completo
    Dado que copié una carpeta de tema válida de otro repertorio
    Cuando vuelvo a abrir el repertorio de destino
    Entonces encuentro sus arreglos, versiones y ajustes sin modificar manualmente el JSON raíz

  @SC0063
  Escenario: Evitar referencias fuera del tema
    Dado un tema cuyo JSON indica una ruta que sale de su carpeta
    Cuando abro el repertorio
    Entonces veo un aviso y la aplicación no lee ni modifica el archivo externo
