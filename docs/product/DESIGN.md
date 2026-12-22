---
version: alpha
name: "Astro-beat"
description: "Atlántico Eléctrico para la biblioteca, el mezclador y la práctica."
aiddbot:
  id: design-system
  type: design-system
  title: "Astro-beat — Sistema de diseño"
  status: draft
colors:
  bg: "#070D19"
  surface: "#0F172A"
  muted: "#94A3B8"
  border: "#1E293B"
  warning: "#FBBF24"
  error: "#F87171"
  on-surface: "#E2E8F0"
  primary: "#60A5FA"
  accent: "#34D399"
---

# Astro-beat — Sistema de diseño

Consulta el [Brief](product.brief.md) para el contexto de producto.

## Visión general

Usar el tema oscuro de [Atlántico Eléctrico](https://github.com/AlbertoBasalo/AlbertoBasalo/blob/master/DESIGN.md). Conservar los [tokens originales](../../src/brand/tokens.css) y el [símbolo A_](../../src/brand/assets/a-mark-dark.svg) junto al nombre de la aplicación. En horizontal, la caída de notas ocupa el área principal y el teclado virtual permanece debajo. Cada tema compatible de la biblioteca abre la práctica en pausa. Mostrar título, autor, pista y velocidad o «Sin practicar». Reservar la selección de pista para la barra de práctica. Durante la sesión, los controles se agrupan en una barra a la izquierda. La guía y el teclado ocupan toda la altura disponible bajo el indicador de progreso. Usar Blades CSS como base para los controles HTML. [Blades CSS](https://blades.dev/).

## Colores

- Usar el azul para las acciones principales y el verde para destacar las notas sobre el fondo azul noche.
- Mantener visibles la separación entre teclas y el punto de llegada de las notas.
- Distinguir estados como pausa y reproducción con texto o iconos, además del color.

## Tipografía

Reservar Audiowide para el nombre de Astro-beat. Usar Inter local con la fuente del sistema como alternativa para controles, nombres de pistas y mensajes, con prioridad a la legibilidad a distancia. Mostrar la velocidad como porcentaje junto a su control. [Audiowide en Google Fonts](https://fonts.google.com/specimen/Audiowide).

## Componentes

### Área de práctica

Mantener cada nota centrada sobre la tecla correspondiente. Reducir los elementos decorativos en la trayectoria de caída para que las notas se distingan de un vistazo.

### Controles

En Mis temas, colocar el buscador antes de la lista. Mostrar desde el inicio la biblioteca y las descargas pendientes en grupos separados. Indicar la fuente y el estado de cada arreglo. Usar «Descargar y abrir» para iniciar la práctica y «Descargar» para conservar un tema sin pistas compatibles.

Abrir «Pistas» como pantalla propia desde cada tema local. Usar todo el ancho y la altura de la ventana. Mantener el título centrado entre «Temas» y «Guardar mezcla». Mantener los controles de reproducción y exportación visibles al desplazar las pistas. Destacar el botón de escucha individual en verde. Marcar la actividad solo con una línea verde en el margen izquierdo. Alinear las pistas en una escala común y dibujar la actividad MIDI en verde sobre una cuadrícula tenue. Una barra vertical ámbar marca la posición. Mostrar los tiempos solo en el transporte. Alinear los extremos del deslizador superior con los de todas las pistas. Su mando y la barra vertical deben coincidir en cualquier posición. Acortar los nombres con puntos suspensivos y conservar el nombre completo accesible.

Usar iconos Lucide con nombre accesible y botones de al menos 44 × 44 píxeles. Los auriculares activan Solo. El altavoz indica el nivel junto al porcentaje y cambia al silenciar. La papelera excluye la pista de la previsualización y de la copia. El icono de deshacer permite incluirla de nuevo. El piano activa En práctica. Mostrar en azul las pistas de selección manual. Destacar el volumen al 0 % y la exclusión en ámbar. Atenuar la fila excluida y mantener «Incluir» visible. Cerrar cada fila con notas válidas con el botón «En práctica» y marcar su selección con un borde verde. Iniciar la práctica desde Mis temas.

Durante la práctica, mantener visible el nombre de la pista elegida. Mostrar la velocidad en un botón sin deslizador.

En el selector, indicar dificultad con círculos verdes, amarillos y naranjas. Mostrar la espera junto al nombre de cada pista antes de la cantidad de notas. Incluir el nivel y la espera en el nombre accesible de cada opción. Durante la espera, mostrar solo los segundos en gris. En los tres últimos segundos, destacar la cifra y el borde superior del teclado con un pulso azul que se congela al pausar.

Usar controles HTML con nombres accesibles, foco visible y espacio suficiente para pulsarlos con el dedo. Permitir el recorrido con Tab y la activación con teclado.
