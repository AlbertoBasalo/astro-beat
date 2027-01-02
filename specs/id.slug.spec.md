---
# Igual que el nombre del archivo, por ejemplo S0030.mi-cambio.spec.md. Los ID no se repiten en el proyecto.
id: "{id}"
slug: "{slug}"
# draft: se definen el objetivo y los límites. No empieces el trabajo.
# approved: solo lo pone Alberto. El trabajo puede empezar.
# done: la verificación ha pasado. Archiva la Spec.
# failed: el trabajo paró sin el resultado previsto. Escribe por qué.
status: draft # draft | approved | done | failed
type: "{tipo}" # feat | fix | refactor | test | docs | chore
related: [] # Features y otras Specs, por ejemplo [F0001, S0029]. Bórralo si no se usa.
---

<!-- Escribe una Spec solo si el cambio no cabe en la conversación o si Alberto debe aprobarlo antes del trabajo. -->
<!-- Una Spec es temporal. Archívala tras la verificación. -->
<!-- Escribe el objetivo y los límites, no los pasos. Bastan unas pocas frases. -->
<!-- Máximo 100 instrucciones. Si no cabe, divide el cambio. Borra cada sección que no aporte nada. -->

# {título}

> Esta Spec define {objetivo}.

## Problema

{problema-y-efecto}

### Fuera del alcance

- {comportamiento-excluido}

## Solución

<!-- Escribe solo las decisiones que el agente no debe cambiar. El agente elige el resto. -->

Sigue la [arquitectura](../docs/PROGRAMMING.md#arquitectura).

{decisión-y-motivo}

## Verificación

Comprueba {ID-de-los-escenarios} en `docs/product/features/{archivo-feature}`. La aprobación de esta Spec los incluye.

<!-- No repitas aquí la Feature. Si no hay Feature, borra la línea anterior y escribe el comportamiento en EARS. -->
<!-- Añade solo requisitos temporales. Las reglas que deben durar van en la Feature o en Requisitos de docs/PROGRAMMING.md. -->
<!-- Para saber si una regla debe durar, pregunta: si alguien la rompe dentro de seis meses, ¿es un fallo? -->

- [ ] `R1` WHEN {evento} el sistema SHALL {respuesta}.
- [ ] `R2` IF {condición-no-deseada} THEN el sistema SHALL {respuesta}.
- [ ] `R3` El sistema SHALL {requisito-temporal}.

## Cambio pendiente

<!-- Solo para una Spec sin Feature. Vuelve al estado draft. Tras la verificación, integra el cambio en el texto, borra esta sección y pon el estado done. -->

{cambio-y-motivo}

- [ ] `R4` El sistema SHALL {respuesta-nueva-o-modificada}.
