# language: es
# Alcance: [Funciones](../../PRODUCT.md#funciones)
@F0001
Característica: Elegir un tema desde la biblioteca

  @SC0036
  Escenario: Practicar una melodía mezclada con percusión en una sola pista
    Dado un MIDI de formato 0 con melodía y percusión en canales distintos
    Cuando abro el tema
    Entonces puedo elegir el canal de la melodía para practicar
    Y la percusión queda como acompañamiento hasta que la añada a la práctica

  @SC0007
  Escenario: Descubrir temas
    Dado que hay más de ocho MIDI en midi/
    Cuando abro la biblioteca
    Entonces veo los temas practicados por último uso y después los nuevos en orden alfabético
    Y cada tema aparece una sola vez con su título y autor si consta en el nombre

  @SC0001
  Esquema del escenario: Abrir un tema nuevo
    Dado que la pista 1 tiene una duración inválida y las demás son compatibles de igual dificultad
    Cuando abro el tema de <total> pistas
    Entonces entro en pausa en la pista 2
    Y el selector muestra <opciones> y queda <estado>

    Ejemplos:
      | total | opciones      | estado       |
      | 2     | solo la 2     | desactivado  |
      | 3     | las 2 y 3     | activado     |

  @SC0002
  Esquema del escenario: Rechazar un tema que no se puede practicar
    Cuando intento abrir <archivo>
    Entonces veo un aviso en Mi repertorio y puedo elegir otro tema

    Ejemplos:
      | archivo                              |
      | un MIDI con acordes en cada pista    |
      | un archivo ilegible                  |

  @SC0021
  Escenario: Recomendar una pista para una mano
    Dado un tema nuevo con bombo, aplausos, un bajo rápido y una melodía lenta con pasos cortos y solapamientos de 20 ms
    Cuando abro el tema
    Entonces el selector ofrece primero la melodía y después el bajo
    Y la guía separa las notas sin alterar el audio de las cuatro pistas

  @SC0003
  Escenario: Cancelar una importación
    Cuando cancelo Abrir MIDI
    Entonces se conserva la biblioteca sin cambios

  @SC0005
  Escenario: Retomar una práctica
    Dado que elegí la pista 3 al 70 % y después practiqué otro tema al 90 %
    Cuando reinicio la aplicación y pulso el primer tema
    Entonces entro en pausa en la pista 3 al 70 % con el sonido y la escucha generales
    Y al volver veo ese tema primero con su pista y velocidad
    Cuando la pista guardada deja de ser compatible y vuelvo a abrir el tema
    Entonces se selecciona la pista recomendada

  @SC0008
  Escenario: Trasladar la biblioteca
    Dado que he practicado un tema al 70 % con piano
    Cuando cierro la aplicación y copio la carpeta completa a otra ubicación
    Entonces al abrir allí el mismo tema recupero la pista, el 70 % y el piano

  @SC0009
  Escenario: Practicar sin permiso de escritura
    Cuando abro un MIDI compatible en una carpeta portátil de solo lectura
    Entonces puedo practicar y veo que los cambios no se han guardado
