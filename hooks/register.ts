import type { Register } from 'claude-code'

type Tier = 'sencilla' | 'intermedia' | 'compleja'

// Modelo que recibe cada nivel de dificultad sin OmniRoute.
const CLAUDE: Record<Tier, string> = {
  sencilla: 'claude-haiku-5-5',
  intermedia: 'claude-sonnet-5-5',
  compleja: 'claude-opus-5-5',
}

const RUBRIC = `Clasifica la dificultad de una petición que un usuario hace a un asistente de programación.
Responde con una sola palabra: SENCILLA, INTERMEDIA o COMPLEJA.
SENCILLA: una pregunta corta, un cambio pequeño y localizado, un texto breve, renombrar algo, un comando.
INTERMEDIA: crear una función, un componente o un archivo; un error con causa clara; un cambio que toca varios archivos de forma directa.
COMPLEJA: diseñar arquitectura, depurar un fallo difuso, refactorizar de forma amplia, decisiones con muchas consecuencias, o razonamiento largo.
Si dudas entre dos niveles, elige el más alto.`

const parseTier = (reply: string): Tier | undefined => {
  const text = reply.trim().toUpperCase()
  if (text.includes('COMPLEJA')) return 'compleja'
  if (text.includes('INTERMEDIA')) return 'intermedia'
  if (text.includes('SENCILLA')) return 'sencilla'
  return undefined
}

// OmniRoute escucha en el puerto 20128 por defecto.
const isOmniRoute = (baseUrl: string | undefined) =>
  !!baseUrl && /:20128\b|omniroute/i.test(baseUrl)

// Nivel de la petición en curso. Undefined = se usa el modelo de la sesión.
let tier: Tier | undefined
// Tabla en uso: CLAUDE, o los combos de OmniRoute.
let models: Record<Tier, string> = CLAUDE

export const register: Register = (on, options) => {
  const omni: Record<Tier, string> = {
    sencilla: String(options.omnirouteSencilla ?? 'auto/fast'),
    intermedia: String(options.omnirouteIntermedia ?? 'auto/coding'),
    compleja: String(options.omnirouteCompleja ?? 'auto/smart'),
  }
  const backend = String(options.backend ?? 'anthropic')

  on('session.start', async ($, e, next) => {
    const useOmni =
      backend === 'omniroute' ||
      (backend === 'auto' && isOmniRoute(await $.env.get('ANTHROPIC_BASE_URL')))
    models = useOmni ? omni : CLAUDE
    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    tier = undefined

    // Los comandos barra y los mensajes vacíos no se clasifican.
    if (e.command || e.text.trim() === '') return next(e)

    try {
      const r = await $.model.complete({
        model: 'haiku',
        prompt: e.text,
        system: RUBRIC,
        effort: 'low',
        maxTokens: 16,
        timeoutMs: 8000,
      })
      tier = r.isAnswered ? parseTier(r.text) : undefined
    } catch {
      tier = undefined
    }

    $.ui.status(tier ? `modelo: ${models[tier]}` : undefined)
    return next(e)
  }).catch(($, e, next) => next(e))

  // Solo el bucle principal: los subagentes conservan su modelo.
  on('turn.step', async function* ($, e, next) {
    const model = e.agentId === undefined && tier ? models[tier] : undefined
    yield* next(model ? { ...e, model } : e)
  })
}
