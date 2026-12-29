# language: es
# Alcance: [Funciones](../../PRODUCT.md#funciones)
@F0005
Característica: Preparar una versión portátil

  @SC0020
  Escenario: Preparar una versión desde un tag
    Dado que el tag coincide con la versión de los manifiestos
    Cuando envío el tag al repositorio
    Entonces GitHub Actions prepara un borrador con el ZIP y el instalador de Windows x64
    Y cada descarga tiene su propia suma SHA-256
    Y la publicación requiere una acción manual
