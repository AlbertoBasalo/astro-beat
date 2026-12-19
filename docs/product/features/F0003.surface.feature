# language: es
@F0003 @S0003
Característica: Validar el paquete portátil en Surface
  @SC0017 @S0003R1 @S0003R3
  Escenario: Tocar desde el atril
    Dado que he extraído el ZIP en una Surface con Windows en horizontal
    Cuando abro Astro-beat y elijo la pista KALIMBA de oxygen-iv.jmj-jarre.mid
    Entonces puedo reproducir, pausar, reiniciar y silenciar por tacto
    Y puedo seguir la melodía completa en mi teclado físico

  @SC0018 @S0003R2 @S0003R3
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

  @SC0019 @S0003R4 @S0008R1
  Escenario: Preparar la distribución portátil
    Dado que el entorno de desarrollo de Windows está preparado
    Cuando ejecuto "bun run release" en la raíz del proyecto
    Entonces obtengo un ZIP verificado tras superar las pruebas y compilar
    Y contiene el ejecutable, la guía y la licencia de Audiowide
    Y el único tema incluido inicialmente es midi/oxygen-iv.jmj-jarre.mid
    Y la suma del ZIP coincide con SHA256SUMS.txt

  @SC0020 @S0008R2
  Escenario: Preparar una versión desde un tag
    Cuando envío un tag de versión que coincide con los manifiestos
    Entonces GitHub Actions prepara un borrador con el ZIP y sus sumas
    Y la publicación requiere una acción manual
