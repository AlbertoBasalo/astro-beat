# language: es
@F0009 @S0022
Característica: Editar las pistas de un tema

  @SC0040
  Escenario: Reconocer la melodía
    Dado un tema local con pistas incompatibles
    Cuando abro el editor
    Entonces veo todas las pistas, su entrada, duración, número de notas y compatibilidad
    Y puedo escuchar por separado cada pista con notas válidas desde su entrada

  @SC0041
  Escenario: Guardar el acompañamiento
    Dado que he bajado el volumen de una pista y silenciado otra
    Cuando guardo la mezcla y vuelvo a abrir el tema
    Entonces se conservan ambos ajustes solo para ese tema
    Y puedo practicar una pista compatible silenciada con su guía y el acompañamiento

  @SC0042
  Escenario: Exportar un arreglo
    Dado que he marcado una pista para excluirla y ajustado el volumen de otra
    Cuando exporto la copia MIDI
    Entonces la biblioteca contiene una copia sin la pista excluida y con la intensidad ajustada
    Y el archivo original permanece intacto

  @SC0043
  Escenario: Reconocer una pista excluida
    Dado que estoy preparando una copia MIDI
    Cuando excluyo una pista
    Entonces su fila se atenúa y deja de sonar en la previsualización de la mezcla
    Cuando vuelvo a incluirla
    Entonces recupera su aspecto y vuelve a sonar al volumen anterior

  @SC0044
  Escenario: Elegir qué pistas practicar
    Dado que he practicado una pista y hay otra compatible
    Cuando quito la primera de la práctica y guardo la mezcla
    Entonces al abrir el tema se selecciona la otra pista
    Y la primera sigue disponible como acompañamiento y en la exportación
    Cuando vuelvo a añadir la primera y guardo
    Entonces puedo elegirla otra vez en la práctica

  @SC0045
  Escenario: Recuperar la selección de práctica
    Dado que he desmarcado todas las pistas de práctica y guardado
    Cuando abro el tema
    Entonces se abre el editor para volver a elegir pistas

  @SC0048 @S0024
  Escenario: Practicar cualquier pista con notas válidas
    Dado un tema con acordes, percusión y una pista vacía
    Cuando abro Pistas
    Entonces puedo marcar En práctica en la última columna de las dos primeras pistas
    Y la pista vacía sigue inactiva
    Cuando marco ambas y pulso Practicar en la pista de acordes
    Entonces la guía muestra todas las teclas simultáneas y puedo cambiar a percusión
    Y al volver a abrir el tema se conservan las dos opciones

  @SC0049 @S0024
  Escenario: Distinguir las pistas que suenan
    Cuando reproduzco la mezcla
    Entonces se resaltan las filas con notas activas que no están silenciadas, excluidas ni a volumen cero
    Y el resaltado sigue los saltos y desaparece en los silencios y al pausar
    Cuando escucho una pista en Solo
    Entonces solo se resalta esa pista mientras suenan sus notas
