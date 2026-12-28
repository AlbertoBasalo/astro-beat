# Astro-beat — Guía de escenarios

El [Brief](../product.brief.md#comportamiento) enumera las funciones. Cada archivo `.feature` describe el resultado que debe observar el usuario. Consulta el [Blueprint](../../programming/programming.blueprint.md#arquitectura) para seguir el recorrido de los datos.

## Del escenario a la prueba

Consulta las funciones de [edición](F0009.editor.feature) y [mezclador](F0011.mezclador.feature) por separado.
Consulta la [tabla de escenarios, código y pruebas](pruebas.md).

## Ejemplo de verificación de SC0030

1. Desde la raíz, ejecuta `bun test tests/desktop.test.ts tests/recents.test.ts`.
2. Ejecuta `bun start`. En una biblioteca de prueba, abre cada archivo de la tabla de ejemplos de [SC0030](F0006.titulo.feature).
3. Compara el título de la ventana con el de la fila correspondiente. Vuelve a **Mi repertorio** después de cada ejemplo y comprueba que el título vuelve a ser **Astro-beat**.

Para localizar otras pruebas con una referencia explícita, ejecuta `git grep -n SC0030 -- tests` con el ID que te interese. Algunas pruebas se identifican solo por la función que comprueban. Sigue el [Playbook](../../process/process.playbook.md#verificar) para cerrar el cambio.
