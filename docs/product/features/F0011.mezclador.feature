# language: es
# Alcance: [Funciones](../../PRODUCT.md#funciones)
@F0011
Característica: Escuchar y controlar la mezcla

  @SC0040
  Escenario: Reconocer la melodía
    Dado un tema local con pistas incompatibles
    Cuando abro el editor
    Entonces veo todas las pistas y sus tramos de actividad en una escala común
    Y puedo escuchar por separado cada pista con notas válidas desde su entrada

  @SC0049
  Escenario: Distinguir las pistas que suenan
    Cuando reproduzco la mezcla
    Entonces se resaltan las filas con notas activas que no están silenciadas, excluidas ni a volumen cero
    Y el resaltado sigue los saltos y desaparece en los silencios y al pausar
    Cuando escucho una pista en Solo
    Entonces solo se resalta esa pista mientras suenan sus notas

  @SC0050
  Escenario: Anticipar cada entrada desde la mesa
    Dado que una pista tiene notas entre los segundos 2 y 4 y entre los segundos 9 y 10
    Cuando reproduzco la mezcla desde el principio
    Entonces veo dos tramos separados por un silencio sin contadores por pista
    Y una barra vertical recorre todas las pistas a la vez
    Y el indicador superior coincide horizontalmente con la barra vertical de las pistas
    Cuando pauso en el segundo 5
    Entonces la barra queda fija entre los dos tramos
    Cuando toco la línea de otra pista en el segundo 9
    Entonces la barra se sitúa al inicio del segundo tramo sin reanudar la escucha
    Cuando pulso Detener
    Entonces la barra vuelve al inicio

  @SC0053
  Escenario: Ajustar el volumen por pulsaciones
    Dado que una pista está al 100 %
    Cuando pulso su botón de volumen
    Entonces muestra 0 % y la pista se silencia sin cambiar su selección de práctica
    Cuando vuelvo a pulsarlo cuatro veces
    Entonces pasa por 25 %, 50 %, 75 % y 100 %
    Y la fila solo tiene los botones Solo, volumen, Excluir y En práctica
    Y los identifico por los iconos de auriculares, altavoz, papelera y piano
    Y el altavoz muestra el porcentaje y refleja el silencio

  @SC0052
  Escenario: Usar el mezclador como pantalla de la aplicación
    Dado que Mi repertorio muestra la marca Ab_ publicada con el tema claro u oscuro del sistema
    Cuando pulso Pistas desde Mi repertorio
    Entonces Pistas conserva el tema y el símbolo Ab_ con el cursor visible sin movimiento si reduzco las animaciones
    Y la mesa ocupa toda la ventana en lugar de la biblioteca
    Y al desplazar las pistas siguen visibles la reproducción, el guardado y la exportación
    Cuando pulso Escape con cambios pendientes
    Entonces puedo cancelar la salida y seguir editando
    Cuando guardo y pulso Temas
    Entonces vuelve la biblioteca con el filtro anterior y se detiene la escucha
    Y si el tema sigue visible, recupera el foco del teclado
