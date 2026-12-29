# language: es
# Alcance: [Funciones](../../PRODUCT.md#funciones)
@F0008
Característica: Instalar Astro-beat en Windows

  @SC0037
  Escenario: Instalar para mi cuenta
    Dado un equipo Windows x64 con WebView2
    Cuando ejecuto el instalador en español sin permisos de administrador
    Entonces puedo elegir si quiero un acceso directo en el escritorio
    Y puedo abrir Astro-beat desde Inicio y practicar el canon

  @SC0038
  Escenario: Conservar la biblioteca
    Dado que he importado un tema y elegido una pista y una velocidad
    Cuando desinstalo Astro-beat desde Windows y vuelvo a instalarlo en la misma carpeta
    Entonces puedo retomar el tema con la pista y la velocidad guardadas
