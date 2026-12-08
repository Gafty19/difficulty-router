# difficulty-router

Mod para Claude Code que clasifica cada petición por dificultad y la envía al modelo que le corresponde:

- **Sencilla** → Haiku 5.5 (`claude-haiku-5-5`)
- **Intermedia** → Sonnet 5.5 (`claude-sonnet-5-5`)
- **Compleja** → Opus 5.5 (`claude-opus-5-5`)

La clasificación la hace Haiku 5.5 con una respuesta corta antes de cada turno. Si duda, elige Sonnet: Opus solo para lo claramente complejo. Las respuestas cortas (8 palabras o menos, como «sí, hazlo») siguen con el modelo de la petición anterior sin volver a clasificar, y al clasificador solo le llegan los primeros 1500 caracteres. Los subagentes conservan su modelo, y los comandos barra no se clasifican. La barra de estado muestra el modelo elegido.

## Instalación

Requiere Claude Code v2.1.287 o posterior.

```
/plugin install difficulty-router --marketplace Gafty19/difficulty-router
```

## Uso

No hay que configurar nada. Escribe tus peticiones con normalidad.

## Con OmniRoute

[OmniRoute](https://github.com/cheaper-inference/OmniRoute) es un gateway de IA local (MIT) que reparte las peticiones entre muchos proveedores, con fallback automático. **Por defecto la mod no lo usa**: hay que activarlo a mano. Activado, envía cada nivel a un combo de OmniRoute en vez de a un modelo Claude fijo:

| Nivel | Combo por defecto |
| --- | --- |
| Sencilla | `auto/fast` |
| Intermedia | `auto/coding` |
| Compleja | `auto/smart` |

1. Instala y arranca OmniRoute: `npm install -g omniroute` y `omniroute` (API y panel en el puerto 20128).
2. Apunta Claude Code a él: `ANTHROPIC_BASE_URL=http://localhost:20128` (en el entorno o en el bloque `env` de `settings.json`).
3. En `/config`, cambia el «Destino» de la mod de `anthropic` (por defecto) a `omniroute`. También existe `auto`, que lo usa solo si la URL tiene el puerto 20128 o la palabra `omniroute`.

En `/config` también puedes cambiar el combo de cada nivel, por ejemplo a uno propio creado en el panel de OmniRoute. La clasificación sigue pidiéndose a `haiku` a través del mismo gateway.

## Licencia

MIT. Quien copie, modifique o redistribuya la mod debe conservar el aviso de copyright «Gafty19» y el texto de la licencia (ver `LICENSE`).
