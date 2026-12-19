# language: es
@F0002 @S0002
Característica: Practicar con guía visual y sonido MIDI o piano
  Antecedentes:
    Dado que he elegido una pista compatible y abierto la práctica

  @SC0010 @S0002R1 @S0002R4
  Escenario: Seguir una melodía
    Cuando pulso Reproducir
    Entonces cada nota llega a su tecla al sonar la melodía
    Y la tecla permanece iluminada mientras dura la nota
    Cuando silencio el audio
    Entonces la guía continúa sin sonido
    Cuando activo el audio
    Entonces escucho la melodía desde la posición actual

  @SC0011 @S0002R2 @S0002R3
  Escenario: Ensayar lentamente
    Cuando reproduzco al 70 % durante dos segundos
    Entonces la melodía avanza 1,4 segundos
    Cuando pauso y ajusto la velocidad al 100 %
    Entonces la posición se conserva en silencio
    Cuando continúo
    Entonces la melodía sigue a velocidad original sin cambiar de tono
    Cuando reinicio
    Entonces vuelvo al inicio en pausa

  @SC0012 @S0002R2 @S0002R4
  Escenario: Repetir y cambiar de pista
    Cuando termina la última nota del tema y vuelvo a reproducir
    Entonces la melodía comienza de nuevo
    Cuando vuelvo a Mis temas
    Entonces el audio deja de sonar y puedo elegir otro tema

  @SC0013 @S0004
  Escenario: Controlar la sesión desde la izquierda
    Entonces la barra queda a la izquierda y la guía ocupa la altura disponible
    Cuando pulso tres veces la velocidad desde el 100 %
    Entonces veo sucesivamente 90 %, 70 % y 100 %
    Cuando adelanto o retrocedo cinco segundos
    Entonces la posición queda dentro de la pista y se conserva la pausa

  @SC0014 @S0006R1 @S0006R2
  Escenario: Cambiar de modo durante la reproducción
    Dado que suenan las notas de la elegida y hay otra pista con acordes
    Y veo «Solo la elegida» y la velocidad sin deslizador
    Cuando pulso cuatro veces el botón de escucha
    Entonces muestra sucesivamente «Todas las demás», «Todas las pistas», «Silenciado» y «Solo la elegida»
    Y el nombre de la pista permanece visible en el selector de pista
    Y escucho sucesivamente los acordes solos, la mezcla completa, silencio y la melodía sola
    Y la guía sigue mostrando únicamente la elegida sin saltos de posición
    Y el audio se silencia al tercer toque y vuelve a sonar al cuarto durante la reproducción

  @SC0015 @S0007R1 @S0007R2
  Escenario: Comparar los instrumentos del archivo con el piano
    Dado un tema con melodía y percusión en el canal 10
    Cuando reproduzco todas las pistas
    Entonces Sonido muestra MIDI y escucho la percusión y el instrumento de la melodía
    Cuando elijo Piano y después MIDI
    Entonces cambia el timbre sin reiniciar la guía ni cambiar la mezcla
    Cuando pauso o vuelvo a Mis temas
    Entonces dejan de sonar también los golpes de percusión

  @SC0016 @S0009R1 @S0009R2
  Escenario: Comparar pistas durante el mismo pasaje
    Dado que reproduzco solo la elegida al 90 %
    Cuando elijo otra pista compatible desde la barra lateral
    Entonces escucho y veo la nueva pista desde la posición actual al 90 %
    Y el selector oculta las pistas incompatibles
    Cuando pauso, activo «Todas las demás» y cambio de pista
    Entonces la guía cambia y la posición permanece en pausa
    Cuando continúo
    Entonces escucho el acompañamiento sin la nueva pista
    Cuando vuelvo a Mis temas
    Entonces veo la última pista elegida junto al título del tema

  @SC0022 @S0013R1
  Escenario: Distinguir las pistas
    Cuando despliego el selector
    Entonces veo el color de dificultad, el nombre y la cantidad de notas
    Y solo veo el número original en pistas sin nombre o con nombre repetido

  @SC0023 @S0013R2
  Escenario: Preparar la entrada tras un silencio largo
    Dado que faltan cinco segundos para tocar
    Entonces veo solo el número 5 en gris sin pulso
    Cuando quedan tres segundos
    Entonces veo la cuenta atrás y un pulso azul sobre el teclado
    Y al pausar se congelan ambos hasta continuar
