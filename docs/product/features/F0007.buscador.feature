# language: es
# Alcance: [Funciones](../../PRODUCT.md#funciones)
@F0007
Característica: Buscar un tema por título o artista

  @SC0046
  Escenario: Personalizar las descargas disponibles
    Dado que guardé junto al ejecutable un catalogo.json válido con un único tema nuevo
    Cuando reinicio Astro-beat sin temas locales
    Entonces solo veo el tema nuevo y puedo buscarlo por artista

  @SC0047
  Escenario: Recuperar el repertorio incluido
    Dado que falta catalogo.json y repertorio.json contiene una entrada inválida
    Cuando inicio Astro-beat
    Entonces veo un aviso y el repertorio incluido completo

  @SC0031
  Escenario: Encontrar un tema local
    Dado que tengo Modell de Kraftwerk en Mi repertorio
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
  Escenario: Conservar una descarga sin pistas compatibles
    Cuando descargo un tema sin pistas para una mano
    Entonces el MIDI queda en mi biblioteca y veo un aviso sin iniciar la práctica

  @SC0034
  Escenario: Intentar descargar sin conexión
    Cuando intento descargar un tema sin red
    Entonces veo un aviso y puedo seguir buscando en la biblioteca

  @SC0035
  Escenario: Explorar todo el repertorio antes de buscar
    Dado que hay temas activos, en borrador y descartados
    Cuando entro en Mi repertorio con el filtro vacío
    Entonces veo los temas locales y las descargas pendientes de todos los estados con su fuente
    Y puedo distinguir los arreglos pendientes de revisión
    Cuando filtro por «Blade Runner»
    Entonces veo las versiones disponibles de ese tema
    Cuando borro el filtro
    Entonces recupero la lista completa sin duplicar archivos locales
