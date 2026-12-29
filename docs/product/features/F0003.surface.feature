# language: es
# Alcance: [Funciones](../../PRODUCT.md#funciones)
@F0003
Característica: Practicar en Surface
  @SC0017
  Escenario: Tocar desde el atril
    Dado que he extraído el ZIP en una Surface con Windows en horizontal
    Cuando abro Astro-beat y elijo Canon 3 en Mi repertorio
    Entonces puedo reproducir, pausar, reiniciar y silenciar por tacto
    Y puedo seguir la melodía completa en mi teclado físico

  @SC0018
  Esquema del escenario: Comprobar la cadencia
    Dado que la pantalla está a 60 Hz
    Cuando reproduzco la melodía al <ritmo> %
    Entonces veo los fps y la mayor racha de segundos bajo 55 fps
    Y al pausar puedo leer el resultado
    Y al cambiar de velocidad empieza otra medición

    Ejemplos:
      | ritmo |
      | 70    |
      | 100   |
