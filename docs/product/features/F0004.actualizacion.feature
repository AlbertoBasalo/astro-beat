# language: es
@F0004 @S0014
Característica: Actualizar la aplicación portátil desde Mis temas

  @SC0024 @S0014R1
  Escenario: Consultar y cancelar
    Dado que uso una beta y hay una beta posterior para Windows x64
    Cuando pulso Buscar actualizaciones y cancelo la propuesta
    Entonces sigo en Mis temas sin descargar el paquete

  @SC0025 @S0014R1
  Escenario: Mantener el canal estable
    Dado que uso una versión estable y solo hay una beta más reciente
    Cuando busco actualizaciones
    Entonces no se ofrece la beta

  @SC0026 @S0014R2 @S0014R3
  Escenario: Instalar una versión verificada
    Cuando acepto una versión posterior y se verifica su descarga
    Entonces Astro-beat se reinicia desde la misma carpeta
    Y conserva mis temas, historial y preferencias

  @SC0027 @S0014R2 @S0014R4
  Escenario: Rechazar una descarga dañada
    Cuando la comprobación del paquete falla
    Entonces la aplicación permanece abierta y puedo seguir practicando

  @SC0028 @S0014R3
  Escenario: Recuperarse de un fallo de copia
    Cuando falla la sustitución del ejecutable
    Entonces se restauran los archivos anteriores y vuelve a abrirse Astro-beat
