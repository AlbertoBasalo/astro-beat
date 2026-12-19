# language: es
# Alcance: ../product.brief.md#alcance
@F0001 @S0001 @S0005
Característica: Abrir un MIDI local y elegir una pista
  Como persona que practica piano a una mano
  Quiero abrir un MIDI local y elegir una pista de una nota a la vez
  Para preparar una melodía que pueda seguir en el teclado

  @SC0001 @S0001R1 @S0001R2
  Escenario: Elegir una de varias pistas compatibles
    Dado un archivo "practica.mid" con una pista compatible llamada "Melodía" y una pista compatible sin nombre
    Cuando abro "practica.mid"
    Entonces veo el nombre del archivo y ambas pistas identificadas
    Cuando selecciono "Melodía" y luego selecciono la pista sin nombre
    Entonces queda seleccionada únicamente la pista sin nombre

  @SC0002 @S0005R2
  Escenario: Identificar pistas no disponibles
    Dado un archivo con una pista con notas solapadas y una pista vacía
    Cuando abro el archivo
    Entonces el selector de pistas está vacío
    Y la aplicación indica que puedo abrir otro archivo

  @SC0003 @S0001R4
  Escenario: Cancelar la apertura de otro archivo
    Dado que tengo "practica.mid" abierto con una pista seleccionada
    Cuando cancelo el selector de archivos
    Entonces "practica.mid" sigue abierto con la misma pista seleccionada

  @SC0004 @S0001R5
  Escenario: Intentar abrir un MIDI ilegible
    Dado que tengo "practica.mid" abierto con una pista seleccionada
    Cuando intento abrir un archivo ".mid" que no se puede leer como MIDI
    Entonces veo un mensaje de error
    Y "practica.mid" sigue abierto con la misma pista seleccionada

  @SC0005 @S0001R6
  Escenario: Sustituir el archivo abierto
    Dado que tengo "practica.mid" abierto con una pista seleccionada
    Cuando abro correctamente "otra-melodia.mid"
    Entonces se muestran las pistas de "otra-melodia.mid"
    Y ninguna pista queda seleccionada

  @SC0006 @S0005R2
  Escenario: Ocultar una pista con duración inválida
    Dado un archivo con una pista con una nota de duración cero y otra pista compatible
    Cuando abro el archivo
    Entonces solo veo la segunda pista con su número original
    Y puedo seleccionar la segunda pista

  @S0005R1
  Escenario: Retomar un tema
    Dado que abrí "uno.mid" y después "dos.mid"
    Cuando reinicio la aplicación y elijo "uno.mid" en recientes
    Entonces veo sus pistas compatibles sin buscar el archivo
    Y "uno.mid" aparece una sola vez al principio del historial
