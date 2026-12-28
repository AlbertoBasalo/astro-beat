# Astro-beat — Restricciones del sistema

Estas restricciones forman parte del [Blueprint](programming.blueprint.md#requisitos). B6 conserva el criterio de validación de S0003R3. Para las pruebas de distribución sigue el [Playbook](../process/process.playbook.md#release-portátil-en-windows).

## Biblioteca, acceso y entorno

- `B1` La aplicación deberá permitir el uso de la biblioteca local y la práctica sin conexión a Internet.
  **Comprobación**. Abre un tema guardado y practica sin red.

- `B2` La aplicación deberá mantener los controles accesibles por tacto y teclado, con nombre accesible y foco visible.
  **Comprobación**. Recorre la biblioteca, el mezclador y la práctica con Tab y por tacto. Revisa el foco y los nombres accesibles.

- `B3` Si falla la lectura de un archivo de configuración o historial, entonces la aplicación deberá impedir su sobrescritura durante esa ejecución.
  **Comprobación**. Daña una copia de cada JSON en una biblioteca de prueba. Compara los archivos antes y después de cerrar la aplicación.

- `B4` El paquete deberá funcionar en Windows x64 con WebView2 sin instalar el entorno de desarrollo.
  **Comprobación**. Abre el ZIP extraído en Windows x64 con WebView2 y sin herramientas de desarrollo.

## Cadencia en Surface

- `B5` El cálculo de cadencia deberá excluir los intervalos en pausa de las rachas bajo 55 fps.
  **Comprobación**. Intercala una pausa entre dos rachas bajo 55 fps. Comprueba que se midan por separado.

- `B6` Antes de publicar la versión estable, la validación deberá documentar sincronía, fps y racha máxima bajo 55 fps al 70 % y al 100 % en una Surface a 60 Hz.
  **Comprobación**. Registra ambas velocidades con la [prueba en Surface](../process/surface.md).

## Empaquetado y compilación

- `B7` El empaquetado deberá verificar cada archivo frente al original y conservar las rutas relativas de los MIDI seleccionados.
  **Comprobación**. Compara las rutas y el contenido de los MIDI del paquete con los originales.

- `B8` La distribución beta deberá incluir el ejecutable, la guía, las licencias y solo `midi/canon-3.astro-beat.mid` como tema. El SHA-256 del ZIP deberá coincidir con el de `SHA256SUMS.txt`.
  **Comprobación**. Revisa el contenido del ZIP y compara su suma con el manifiesto.

- `B9` Si el tag difiere de la versión de cualquiera de los manifiestos de Bun, Tauri o Cargo, entonces la compilación deberá detenerse.
  **Comprobación**. En una copia de prueba, compara un tag con cada manifiesto y provoca una discrepancia por vez.

- `B10` La caché deberá excluir los artefactos propios de Astro-beat y distinguir cambios de compilador y dependencias sin invalidarse por la versión de la aplicación.
  **Comprobación**. Compara las claves al cambiar solo la versión, después el compilador y después una dependencia. Inspecciona la caché guardada.

## Actualización

- `B11` El actualizador deberá consultar GitHub solo a petición del usuario y descargar el paquete solo con su consentimiento.
  **Comprobación**. Abre Mis temas, busca actualizaciones y cancela. Revisa cuándo se inicia cada petición.

- `B12` El instalador deberá aceptar solo versiones posteriores para Windows x64 del repositorio del proyecto. Antes de extraer deberá verificar el SHA-256 en la edición personal o exigir una firma válida si integra clave pública.
  **Comprobación**. Prueba una versión anterior, una suma incorrecta y una firma inválida en el modo que la exige. Comprueba que se rechacen antes de extraer.

- `B13` El instalador deberá esperar a que terminen las escrituras y se cierre la aplicación antes de sustituir únicamente el ejecutable, las licencias y las instrucciones.
  **Comprobación**. Mantén abierta la aplicación mientras termina una escritura. Compara los archivos tras el cierre y la sustitución.

- `B14` Si faltan permisos de escritura o falla la verificación, entonces el instalador deberá mantener intactos los archivos de la instalación.
  **Comprobación**. Simula una carpeta sin permiso de escritura y un paquete dañado en pruebas separadas. Compara la instalación antes y después.

## Instalación y distribución

- `B15` El sistema deberá conservar los MIDI personales y los dos JSON durante la reinstalación, actualización y desinstalación.
  **Comprobación**. Compara los MIDI y ambos JSON después de cada operación en una cuenta de prueba.

- `B16` El sistema deberá generar una suma SHA-256 independiente para el instalador sin cambiar el manifiesto del ZIP que leen las betas anteriores.
  **Comprobación**. Calcula las sumas del instalador y del ZIP. Comprueba que el manifiesto del ZIP conserve su formato.
