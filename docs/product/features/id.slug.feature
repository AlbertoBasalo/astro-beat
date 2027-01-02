# language: es
# Alcance: [Funciones](../../PRODUCT.md#funciones)
# Nombra el archivo con el ID de la Feature, por ejemplo F0012.mi-funcion.feature. No reutilices un ID.
# Escribe aquí cada valor de una regla, como un límite. Los demás documentos lo enlazan y el código lo define en un solo lugar.
# Las pruebas vuelven a escribir el valor: una prueba que lo lee del código no puede detectar un valor incorrecto.
# Escribe o cambia este archivo antes del código. Sigue vigente tras la entrega. No hace falta una herramienta de Gherkin.
@{id}
Característica: {nombre-de-la-función}
  Como {rol}
  Quiero {capacidad}
  Para {beneficio}

  # La Regla es opcional. Usa RuleSpeak, por ejemplo: Una pista debe recomendarse solo si no contiene acordes.
  Regla: {sujeto} debe {obligación} solo si {condición}

    # Un Escenario es un caso que demuestra la Regla. No lo repitas en una Spec. Su ID es único en el proyecto, por ejemplo SC0064.
    @{id-del-escenario}
    Escenario: {nombre-del-escenario}
      Dado {estado-inicial}
      Cuando {acción}
      Entonces {resultado-observable}
