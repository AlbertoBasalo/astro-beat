# language: es
@F0009 @S0021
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
