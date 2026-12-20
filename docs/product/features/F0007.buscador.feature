# language: es
@F0007 @S0016
Característica: Buscar un tema por título o artista

  @SC0031
  Escenario: Encontrar un tema local
    Dado que tengo Modell de Kraftwerk en Mis temas
    Cuando busco «kraftwerk»
    Entonces veo Modell en mi biblioteca sin otra oferta de descarga del mismo archivo
    Cuando borro la búsqueda
    Entonces recupero la lista completa en su orden original

  @SC0032
  Escenario: Practicar un tema del repertorio
    Dado que no tengo Oxygène Part 4
    Cuando busco «oxygene»
    Entonces veo el título, el artista y la fuente BitMidi
    Cuando elijo descargar y abrir el tema
    Entonces entro en pausa con las pistas compatibles disponibles
    Y puedo volver a abrir el tema sin conexión

  @SC0033
  Escenario: Descartar una descarga sin pistas compatibles
    Cuando descargo un tema sin pistas para una mano
    Entonces veo un aviso y puedo elegir otro resultado

  @SC0034
  Escenario: Intentar descargar sin conexión
    Cuando intento descargar un tema sin red
    Entonces veo un aviso y puedo seguir buscando en la biblioteca

  @SC0035
  Escenario: Mostrar solo descargas activas del repertorio
    Dado que el repertorio contiene temas activos, en borrador y descartados
    Cuando busco esos temas por título
    Entonces solo veo ofertas de descarga para los temas activos
    Y sigo viendo los archivos que ya tengo en mi biblioteca
