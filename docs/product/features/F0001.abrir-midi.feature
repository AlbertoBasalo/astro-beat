# language: es
@F0001 @S0011
Característica: Elegir un tema desde la biblioteca

  @SC0007 @S0011R1
  Escenario: Descubrir temas
    Dado que hay más de ocho MIDI en midi/
    Cuando abro la biblioteca
    Entonces veo los temas practicados por último uso y después los nuevos en orden alfabético
    Y cada tema aparece una sola vez con su título y autor si consta en el nombre

  @SC0001 @S0011R2
  Escenario: Abrir un tema nuevo
    Dado un MIDI con una pista inválida seguida de dos compatibles de igual dificultad
    Cuando pulso el tema
    Entonces entro en práctica en pausa con la pista 2
    Y solo puedo elegir las pistas 2 y 3 en la barra lateral

  @SC0006 @S0011R2
  Escenario: Ocultar una pista con duración inválida
    Dado un tema con una pista de duración inválida y otra compatible
    Cuando abro el tema
    Entonces la pista compatible queda seleccionada y el selector está desactivado

  @SC0002 @S0011R2
  Escenario: Abrir un tema sin pistas compatibles
    Cuando abro un tema con acordes en todas las pistas
    Entonces veo un aviso en la biblioteca y puedo elegir otro tema

  @SC0021 @S0012R1 @S0012R2 @S0012R3
  Escenario: Recomendar una pista para una mano
    Dado un tema nuevo con bombo, aplausos, un bajo rápido y una melodía lenta con pasos cortos y solapamientos de 20 ms
    Cuando abro el tema
    Entonces el selector ofrece primero la melodía y después el bajo
    Y la guía separa las notas sin alterar el audio de las cuatro pistas

  @SC0004 @S0011R2
  Escenario: Intentar abrir un MIDI ilegible
    Cuando intento abrir un archivo ilegible
    Entonces veo un aviso en la biblioteca y puedo elegir otro tema

  @SC0003 @S0011R1
  Escenario: Cancelar una importación
    Cuando cancelo Abrir MIDI
    Entonces se conserva la biblioteca sin cambios

  @SC0005 @S0010R1 @S0010R2 @S0011R2
  Escenario: Retomar una práctica
    Dado que elegí la pista 3 al 70 % y después practiqué otro tema al 90 %
    Cuando reinicio la aplicación y pulso el primer tema
    Entonces entro en pausa en la pista 3 al 70 % con el sonido y la escucha generales
    Y al volver veo ese tema primero con su pista y velocidad
    Y si la pista guardada deja de ser compatible se usa la primera disponible

  @SC0008 @S0010R1 @S0010R2
  Escenario: Trasladar la biblioteca
    Dado que he practicado un tema al 70 % con piano
    Cuando cierro la aplicación y copio la carpeta completa a otra ubicación
    Entonces al abrir allí el mismo tema recupero la pista, el 70 % y el piano

  @SC0009 @S0010R3
  Escenario: Practicar sin permiso de escritura
    Cuando abro un MIDI compatible en una carpeta portátil de solo lectura
    Entonces puedo practicar y veo que los cambios no se han guardado
