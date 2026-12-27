# language: es
# Alcance: [Brief](../product.brief.md#alcance)
@F0009
Característica: Editar las pistas de un tema

  @SC0040
  Escenario: Reconocer la melodía
    Dado un tema local con pistas incompatibles
    Cuando abro el editor
    Entonces veo todas las pistas y sus tramos de actividad en una escala común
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
    Entonces obtengo una copia externa en modo repertorio sin la pista excluida y con la intensidad ajustada
    Y el archivo original permanece intacto

  @SC0043
  Escenario: Reconocer una pista excluida
    Dado que estoy preparando una copia MIDI
    Cuando excluyo una pista
    Entonces su fila se atenúa y deja de sonar en la previsualización de la mezcla
    Y la papelera cambia a un icono de deshacer con el nombre Incluir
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

  @SC0048
  Escenario: Practicar cualquier pista con notas válidas
    Dado un tema con acordes, percusión y una pista vacía
    Cuando abro Pistas
    Entonces puedo marcar En práctica en la última columna de las dos primeras pistas
    Y la pista vacía sigue inactiva
    Cuando marco ambas, guardo la mezcla y abro el tema desde Mi repertorio
    Entonces la guía muestra todas las teclas simultáneas y puedo cambiar a percusión
    Y al volver a abrir el tema se conservan las dos opciones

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

  @SC0051
  Escenario: Ajustar una pista sin abrir la práctica
    Cuando ajusto el volumen y marco En práctica en la última columna
    Entonces puedo guardar ambos cambios sin salir de la mesa
    Y el botón En práctica muestra la selección sin abrir la guía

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
    Dado que Mi repertorio muestra la marca A_ publicada con el tema claro u oscuro del sistema
    Cuando pulso Pistas desde Mi repertorio
    Entonces Pistas conserva el tema y el símbolo A_ con el cursor visible sin movimiento si reduzco las animaciones
    Y la mesa ocupa toda la ventana en lugar de la biblioteca
    Y al desplazar las pistas siguen visibles la reproducción, el guardado y la exportación
    Cuando pulso Escape con cambios pendientes
    Entonces puedo cancelar la salida y seguir editando
    Cuando guardo y pulso Temas
    Entonces vuelve la biblioteca con el filtro anterior y se detiene la escucha
    Y si el tema sigue visible, recupera el foco del teclado
