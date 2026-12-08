import type { Register } from 'claude-code'

// Modelo que recibe cada nivel de dificultad.
const MODELS = {
  sencilla: 'claude-haiku-5-5',
  intermedia: 'claude-sonnet-5-5',
  compleja: 'claude-opus-5-5',
} as const

type Tier = keyof typeof MODELS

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

// Nivel de la petición en curso. Undefined = se usa el modelo de la sesión.
let tier: Tier | undefined

export const register: Register = on => {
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

    $.ui.status(tier ? `modelo: ${MODELS[tier]}` : undefined)
    return next(e)
  }).catch(($, e, next) => next(e))

  // Solo el bucle principal: los subagentes conservan su modelo.
  on('turn.step', async function* ($, e, next) {
    const model = e.agentId === undefined && tier ? MODELS[tier] : undefined
    yield* next(model ? { ...e, model } : e)
  })
}
