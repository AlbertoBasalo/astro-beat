# Prueba en Surface

Comprueba el control táctil y la cadencia de la guía en [SC0017 y SC0018](../product/features/F0003.surface.feature).
Registra los resultados de [B6](../programming/constraints.md#cadencia-en-surface) cuando haya indicios de regresión.

## SC0017 · Tocar desde el atril

1. Extrae el ZIP en la Surface. Coloca la pantalla en horizontal y selecciona 60 Hz en Windows.
2. Abre Canon 3 desde Mi repertorio y elige una pista compatible.
3. Comprueba por tacto Reproducir, Pausar, Continuar y Reiniciar.
4. Silencia el audio, vuelve a «Solo la elegida» y comprueba que recuperas el sonido.

## SC0018 · Medir la cadencia

1. Selecciona el 70 %, reinicia y toca el canon completo sin cambiar de ventana.
2. Comprueba si el sonido coincide con la llegada de las notas a las teclas.
3. Anota los resultados antes de reiniciar, repetir o cambiar la velocidad. Estas acciones borran la medición.
4. Repite al 100 %. Comprueba que se inicia otra medición y que puedes leerla en pausa.

Los fps indican la frecuencia de actualización del último segundo aproximadamente. El objetivo es acercarse a 60 fps.
«Máx. bajo 55 fps» indica la racha más larga por debajo de 55 fps, sin contar las pausas.

## Registro

Anota la versión, el modelo de Surface y la frecuencia de pantalla junto a los resultados.

| Velocidad | Últimos fps | Máx. bajo 55 fps (s) | ¿Sonido sincronizado? | ¿Melodía completa? |
| --- | --- | --- | --- | --- |
| 70 % | | | | |
| 100 % | | | | |

Describe cualquier fallo táctil y el paso en que ocurrió.
Consulta los [resultados de referencia](../../CHANGELOG.md#práctica-en-windows-y-surface).
