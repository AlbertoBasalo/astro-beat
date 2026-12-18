# language: es
@F0002 @S0002
Característica: Practicar con guía visual y piano
  Antecedentes:
    Dado que he elegido una pista compatible y abierto la práctica

  @S0002R1 @S0002R4
  Escenario: Seguir una melodía
    Cuando pulso Reproducir
    Entonces cada nota llega a su tecla al sonar el piano
    Y la tecla permanece iluminada mientras dura la nota
    Cuando silencio el piano
    Entonces la guía continúa sin sonido
    Cuando activo el piano
    Entonces escucho la melodía desde la posición actual

  @S0002R2 @S0002R3
  Escenario: Ensayar lentamente
    Cuando reproduzco al 25 % durante cuatro segundos
    Entonces la melodía avanza un segundo
    Cuando pauso y ajusto la velocidad al 100 %
    Entonces la posición se conserva en silencio
    Cuando continúo
    Entonces la melodía sigue a velocidad original sin cambiar de tono
    Cuando reinicio
    Entonces vuelvo al inicio en pausa

  @S0002R2 @S0002R4
  Escenario: Repetir y cambiar de pista
    Cuando termina la última nota y vuelvo a reproducir
    Entonces la melodía comienza de nuevo
    Cuando vuelvo a las pistas
    Entonces el piano deja de sonar y puedo elegir otra pista
