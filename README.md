# difficulty-router

Mod para Claude Code que clasifica cada petición por dificultad y la envía al modelo que le corresponde:

- **Sencilla** → Haiku 5.5 (`claude-haiku-5-5`)
- **Intermedia** → Sonnet 5.5 (`claude-sonnet-5-5`)
- **Compleja** → Opus 5.5 (`claude-opus-5-5`)

La clasificación la hace Haiku 5.5 con una respuesta corta antes de cada turno. Si tiene dudas entre dos niveles, elige el más alto. Los subagentes conservan su modelo, y los comandos barra no se clasifican. La barra de estado muestra el modelo elegido.

## Instalación

Requiere Claude Code v2.1.287 o posterior.

```
/plugin install difficulty-router --marketplace Gafty19/difficulty-router
```

## Uso

No hay que configurar nada. Escribe tus peticiones con normalidad.

## Licencia

MIT. Quien copie, modifique o redistribuya la mod debe conservar el aviso de copyright «Gafty19» y el texto de la licencia (ver `LICENSE`).
