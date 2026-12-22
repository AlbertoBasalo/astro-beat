# language: es
# Alcance: [Brief](../product.brief.md#alcance)
@F0006
Característica: Identificar el tema en la ventana

  @SC0030
  Esquema del escenario: Consultar el título durante la práctica
    Dado que estoy en Mis temas
    Cuando abro <archivo>
    Entonces el título de la ventana es «<titulo>»
    Cuando vuelvo a Mis temas
    Entonces el título vuelve a ser «Astro-beat»

    Ejemplos:
      | archivo              | titulo                          |
      | modell.kraftwerk.mid | Astro-beat · Modell — Kraftwerk |
      | tema.mid             | Astro-beat · Tema               |
