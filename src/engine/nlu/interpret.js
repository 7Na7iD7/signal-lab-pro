import { normalize } from './normalize.js'
import { helpAndTheme, codeTab } from './intents/app.js'
import { systemIntent } from './intents/system.js'
import { convolutionIntent } from './intents/convolution.js'
import { fourierIntent } from './intents/fourier.js'
import { signalIntent } from './intents/signal.js'

// Order matters: the first handler that recognises the sentence wins.
const INTENTS = [helpAndTheme, systemIntent, convolutionIntent, codeTab, fourierIntent, signalIntent]

export function interpret(raw) {
  const t = normalize(raw)
  if (!t) return { ok: false, patches: [], reply: 'چیزی بنویس تا اجرا کنم.' }
  for (const intent of INTENTS) {
    const result = intent(t, raw)
    if (result) return result
  }
  return {
    ok: false,
    patches: [],
    reply:
      'متوجه نشدم. مثلاً بنویس: «موج مربعی با ۱۵ هارمونیک» یا «سیستم y = x(t-1) + 1». برای فهرست نمونه «کمک» را بزن.',
    play: null
  }
}
