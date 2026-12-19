# language: es
@F0003 @S0003
Característica: Validar el paquete portátil en Surface
  @S0003R1 @S0003R3
  Escenario: Tocar desde el atril
    Dado que he extraído el ZIP en una Surface con Windows en horizontal
    Cuando abro Astro-beat y elijo la pista Melodía del MIDI de prueba
    Entonces puedo reproducir, pausar, reiniciar y silenciar por tacto
    Y puedo seguir la melodía completa en mi teclado físico

  @S0003R2 @S0003R3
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

  @S0003R4
  Escenario: Preparar la distribución portátil
    Dado que el entorno de desarrollo de Windows está preparado
    Cuando ejecuto "bun run release" en la raíz del proyecto
    Entonces obtengo un ZIP verificado tras superar las pruebas y compilar
    Y contiene el ejecutable, la guía y la licencia de Audiowide
    Y conserva midi/Orbita.mid, midi/oxygene-4.mid y los casos de midi/S0001/
