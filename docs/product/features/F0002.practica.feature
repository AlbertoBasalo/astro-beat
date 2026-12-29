# language: es
# Alcance: [Funciones](../../PRODUCT.md#funciones)
@F0002
Característica: Practicar con guía visual y sonido MIDI o piano
  Antecedentes:
    Dado que he elegido una pista compatible y abierto la práctica

  @SC0010
  Escenario: Seguir una melodía
    Cuando pulso Reproducir
    Entonces cada nota llega a su tecla al sonar la melodía
    Y la tecla permanece iluminada mientras dura la nota
    Cuando silencio el audio
    Entonces la guía continúa sin sonido
    Cuando activo el audio
    Entonces escucho la melodía desde la posición actual

  @SC0011
  Escenario: Ensayar lentamente
    Cuando reproduzco al 70 % durante dos segundos
    Entonces la melodía avanza 1,4 segundos
    Cuando pauso y ajusto la velocidad al 100 %
    Entonces la posición se conserva en silencio
    Cuando continúo
    Entonces la melodía sigue a velocidad original sin cambiar de tono
    Cuando reinicio
    Entonces vuelvo al inicio en pausa

  @SC0012
  Escenario: Repetir y volver a Mi repertorio
    Cuando termina la última nota del tema y vuelvo a reproducir
    Entonces la melodía comienza de nuevo
    Cuando vuelvo a Mi repertorio
    Entonces el audio deja de sonar y puedo elegir otro tema

  @SC0013
  Escenario: Controlar la sesión desde la izquierda
    Dado que la práctica está en pausa al 100 %
    Cuando pulso tres veces la velocidad desde el 100 %
    Entonces veo sucesivamente 90 %, 70 % y 100 %
    Cuando adelanto o retrocedo cinco segundos
    Entonces la posición queda dentro de la pista y se conserva la pausa

  @SC0014
  Escenario: Cambiar de modo durante la reproducción
    Dado que suenan las notas de la elegida y hay otra pista con acordes
    Y el modo inicial es «Solo la elegida»
    Cuando pulso cuatro veces el botón de escucha
    Entonces paso por «Todas las demás», «Todas las pistas», «Silenciado» y «Solo la elegida»
    Y escucho los acordes, la mezcla, silencio y la melodía sola en ese orden
    Y la guía sigue mostrando la pista elegida sin saltos de posición

  @SC0015
  Escenario: Comparar los instrumentos del archivo con el piano
    Dado un tema con melodía y percusión en el canal 10
    Cuando reproduzco todas las pistas
    Entonces Sonido muestra MIDI y escucho la percusión y el instrumento de la melodía
    Cuando elijo Piano y después MIDI
    Entonces cambia el timbre sin reiniciar la guía ni cambiar la mezcla
    Cuando pauso o vuelvo a Mi repertorio
    Entonces dejan de sonar también los golpes de percusión

  @SC0016
  Escenario: Comparar pistas durante el mismo pasaje
    Dado que reproduzco solo la elegida al 90 %
    Cuando elijo otra pista compatible desde la barra lateral
    Entonces escucho y veo la nueva pista desde la posición actual al 90 %
    Y el selector oculta las pistas no incluidas en la práctica
    Cuando pauso, activo «Todas las demás» y cambio de pista
    Entonces la guía cambia y la posición permanece en pausa
    Cuando continúo
    Entonces escucho el acompañamiento sin la nueva pista
    Cuando vuelvo a Mi repertorio
    Entonces veo la última pista elegida junto al título del tema

  @SC0022
  Escenario: Distinguir las pistas
    Cuando despliego el selector
    Entonces veo el color de dificultad, el nombre y la cantidad de notas
    Y solo veo el número original en pistas sin nombre o con nombre repetido

  @SC0023
  Escenario: Preparar la entrada tras un silencio largo
    Dado que el contador muestra un 5 gris sin pulso durante un silencio
    Cuando quedan tres segundos
    Entonces veo la cuenta atrás y un pulso azul sobre el teclado
    Y al pausar se congelan ambos hasta continuar

  @SC0039
  Escenario: Comparar la espera antes de elegir una pista
    Dado que estoy en pausa al 70 % y una pista entra dentro de 7 segundos del tema
    Cuando despliego el selector de pistas
    Entonces veo «En 10 s» junto a esa pista
    Y veo «Ahora» si hay una nota en curso o «Fin» si ya no quedan notas
    Y al cambiar la velocidad o saltar y volver a abrir el selector veo la espera actualizada
