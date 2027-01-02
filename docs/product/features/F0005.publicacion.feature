# language: es
# Alcance: [Funciones](../../PRODUCT.md#funciones)
@F0005
Característica: Publicar una versión portátil

  @SC0020
  Escenario: Publicar una versión con su número
    Dado que `main` contiene la versión en los manifiestos y sus novedades en el historial
    Cuando lanzo el flujo de publicación sobre `main` con ese número
    Entonces GitHub Actions crea el tag y publica el ZIP y el instalador de Windows x64
    Y las notas enlazan las dos descargas y resumen las novedades
    Y cada descarga tiene su propia suma SHA-256
    Y no queda ningún borrador por aprobar
