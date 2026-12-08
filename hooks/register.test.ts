import { expect, mock, test } from 'claude-code/testing'

const LARGA = 'diseña la arquitectura del módulo de pagos con colas, reintentos y auditoría'

const answer = (on: any, word: string, calls = { n: 0 }) => {
  on('model.complete', () => { calls.n++; return { value: { isAnswered: true, text: word, usage: { input_tokens: 1, output_tokens: 1 } } } })
  on('ui.status', () => ({ value: undefined }))
}

const stepModel = async ($: any, on: any, texts = [LARGA]) => {
  let seen = ''
  on('session.start', (_: any, e: any) => e)
  on('prompt.submit', (_: any, e: any) => ({ text: e.text }))
  on('turn.step', async function* (_: any, e: any) {
    seen = e.model
    return { turnId: e.turnId, index: e.index, text: '', answer: '', toolUses: [] }
  })
  await $.session.start({ source: 'startup', cwd: '/tmp' })
  for (const text of texts) await $.prompt.submit({ text })
  const s = $.turn.step({ turnId: 't', index: 0, model: 'sonnet', messageCount: 1 })
  for await (const _ of s) {}
  return seen
}

test('con ANTHROPIC_BASE_URL de OmniRoute y destino auto usa sus combos', { options: { backend: 'auto' } }, async ($, on) => {
  mock.env(on, { ANTHROPIC_BASE_URL: 'http://localhost:20128/v1' })
  answer(on, 'COMPLEJA')
  expect(await stepModel($, on)).toBe('auto/smart')
})

test('por defecto no usa OmniRoute aunque la URL apunte a él', async ($, on) => {
  mock.env(on, { ANTHROPIC_BASE_URL: 'http://localhost:20128/v1' })
  answer(on, 'COMPLEJA')
  expect(await stepModel($, on)).toBe('claude-opus-5-5')
})

test('sin OmniRoute usa los modelos Claude', async ($, on) => {
  mock.env(on, {})
  answer(on, 'SENCILLA')
  expect(await stepModel($, on)).toBe('claude-haiku-5-5')
})

test('backend omniroute con combo propio', { options: { backend: 'omniroute', omnirouteIntermedia: 'mi-combo' } }, async ($, on) => {
  mock.env(on, {})
  answer(on, 'INTERMEDIA')
  expect(await stepModel($, on)).toBe('mi-combo')
})

test('una respuesta corta conserva el nivel y no reclasifica', async ($, on) => {
  mock.env(on, {})
  const calls = { n: 0 }
  answer(on, 'COMPLEJA', calls)
  expect(await stepModel($, on, [LARGA, 'Sí, aplícalos'])).toBe('claude-opus-5-5')
  expect(calls.n).toBe(1)
})
