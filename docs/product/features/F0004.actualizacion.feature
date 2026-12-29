# language: es
# Alcance: [Funciones](../../PRODUCT.md#funciones)
@F0004
Característica: Actualizar la aplicación portátil desde Mi repertorio

  @SC0024
  Escenario: Consultar y cancelar
    Dado que uso una beta y hay una beta posterior para Windows x64
    Cuando pulso Buscar actualizaciones
    Entonces veo mi versión y la beta disponible
    Cuando cancelo la propuesta
    Entonces sigo en Mi repertorio sin descargar el paquete

  @SC0025
  Escenario: Mantener el canal estable
    Dado que uso una versión estable y solo hay una beta más reciente
    Cuando busco actualizaciones
    Entonces no se ofrece la beta

  @SC0026
  Esquema del escenario: Instalar una versión verificada
    Dado que uso una <origen> en Windows x64 y hay una <destino> posterior
    Cuando acepto instalar la versión ofrecida
    Entonces Astro-beat se reinicia desde la misma carpeta
    Y conserva mis temas, historial y preferencias

    Ejemplos:
      | origen          | destino         |
      | beta            | beta            |
      | beta            | versión estable |
      | versión estable | versión estable |

  @SC0027
  Escenario: Rechazar una descarga dañada
    Cuando la comprobación del paquete falla
    Entonces la aplicación permanece abierta y puedo seguir practicando

  @SC0028
  Escenario: Recuperarse de un fallo de copia
    Cuando falla la sustitución del ejecutable
    Entonces se restauran los archivos anteriores y vuelve a abrirse Astro-beat

  @SC0029
  Escenario: Buscar una actualización sin conexión
    Dado que la Surface no tiene conexión
    Cuando busco actualizaciones
    Entonces veo un aviso y puedo practicar un tema local
