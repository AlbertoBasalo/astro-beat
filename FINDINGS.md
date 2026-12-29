# Astro-beat — Hallazgos pendientes

## Deuda

### Enlaces rotos en el histórico

Detectados por `@codex` en la revisión del 29/12/2026.

En [pre-light](docs/history/pre-light/) hay 32 enlaces locales a archivos que no se conservaron dentro de la copia histórica.
Por ejemplo, su README enlaza a `repertorio.json` y su Blueprint a `src/editor.ts` dentro de esa copia.
Los enlaces ya fallaban en `4b7bba8`. El histórico debe permanecer intacto.
