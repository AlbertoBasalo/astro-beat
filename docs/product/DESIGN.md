---
version: alpha
name: "Astro-beat"
description: "Guía visual de la sesión de práctica en Surface."
aiddbot:
  id: design-system
  type: design-system
  title: "Astro-beat — Sistema de diseño"
  status: draft
colors:
  surface: "#080F1D"
  on-surface: "#EAF4FF"
  primary: "#60A5FA"
  accent: "#4ADE80"
---

# Astro-beat — Sistema de diseño

## Visión general

Interfaz limpia y moderna con fondo espacial azul noche. En horizontal, la caída de notas ocupa el área principal y el teclado virtual permanece debajo. La apertura de archivos, la selección de pista y los controles ocupan una franja accesible desde el atril. Usar Blades CSS como base para los controles HTML. [Blades CSS](https://blades.dev/).

## Colores

- Usar el azul para las acciones principales y el verde para destacar las notas sobre el fondo azul noche.
- Mantener visibles la separación entre teclas y el punto de llegada de las notas.
- Distinguir estados como pausa y reproducción con texto o iconos, además del color.

## Tipografía

Usar Audiowide para el nombre de Astro-beat y los títulos destacados. Usar la fuente del sistema de Windows para controles, nombres de pistas y mensajes, con prioridad a la legibilidad a distancia. Mostrar la velocidad como porcentaje junto a su control. [Audiowide en Google Fonts](https://fonts.google.com/specimen/Audiowide).

## Componentes

### Área de práctica

Mantener cada nota centrada sobre la tecla correspondiente. Reducir los elementos decorativos en la trayectoria de caída para que las notas se distingan de un vistazo.

### Controles

Usar controles HTML con nombres accesibles, foco visible y espacio suficiente para pulsarlos con el dedo. Permitir el recorrido con Tab y la activación con teclado.
