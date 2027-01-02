# Astro-beat

> Practica melodías MIDI en tu teclado físico siguiendo las notas que caen en pantalla. No necesitas conectar el teclado al ordenador.

[![Versión](https://img.shields.io/github/v/tag/AlbertoBasalo/astro-beat?color=2563EB&sort=semver&include_prereleases)](CHANGELOG.md) [![Licencia](https://img.shields.io/github/license/AlbertoBasalo/astro-beat?color=047E58)](LICENSE)

**Estado:** en producción. Consulta [hacia dónde vamos](ROADMAP.md) y [qué hay de nuevo](CHANGELOG.md).

## Úsalo

### Primeros pasos

1. **[Descargar Astro-beat para Windows x64 · 0.2.0 estable](https://github.com/AlbertoBasalo/astro-beat/releases/download/v0.2.0/Astro-beat-0.2.0-windows-x64-Setup.exe)** · [ZIP portátil](https://github.com/AlbertoBasalo/astro-beat/releases/download/v0.2.0/Astro-beat-0.2.0-windows-x64.zip)
2. Abre Astro-beat y busca «Canon» en **Mi repertorio**. El canon de Pachelbel viene incluido.
3. Elige una pista, baja la velocidad al **70 %** y pulsa **Reproducir**.
4. Cuando una nota llegue al teclado de la pantalla, pulsa la misma tecla en tu teclado.

### Aprende más

¿Quieres añadir tus temas, preparar el acompañamiento o actualizar la aplicación? El [MANUAL](MANUAL.md) te lo explica paso a paso.

## Desarróllalo

### Prepáralo

1. Instala [Bun](https://bun.com/docs/installation) 1.5.0.
2. Ejecuta `bun install --frozen-lockfile` en la raíz del proyecto.
3. Ejecuta `bun run dev`.
4. Abre [localhost:1420](http://127.0.0.1:1420/) y comprueba que ves **Mi repertorio**. Si Vite ya está en marcha, abre esa dirección directamente.

### Documentos útiles

- [STATUS](STATUS.md): quién hace qué ahora, personas y agentes. Si tu nombre está en QUESTION, el trabajo te espera.
- [AGENTS](AGENTS.md): el [producto](docs/PRODUCT.md), la [tecnología y las órdenes](docs/PROGRAMMING.md), y [cómo hacemos un cambio](AGENTS.md#proceso).
- [Dónde está cada cosa](docs/PROGRAMMING.md#dónde-está-cada-cosa): por dónde empezar a leer el código.
- [Publicar una versión para Windows](docs/process/distribucion.md#release-portátil-en-windows).

---

Hecho por [Alberto Basalo](https://albertobasalo.dev) · [Licencia MIT](LICENSE) para el código · [Repositorio](https://github.com/AlbertoBasalo/astro-beat) · Documentado con [AIDD](https://aiddlabs.github.io/AIDDbook/)

[Audiowide e Inter](src/audiowide-LICENSE.txt) y los MIDI de terceros conservan sus propias licencias.
