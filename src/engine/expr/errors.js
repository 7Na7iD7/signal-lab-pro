import { unfa } from '../format.js'

export class ExprError extends Error {}

export const BUILTIN = {
  u: x => (x >= 0 ? 1 : 0),
  step: x => (x >= 0 ? 1 : 0),
  p: x => (x >= 0 && x < 1 ? 1 : 0),
  rect: x => (Math.abs(x) < 0.5 ? 1 : Math.abs(Math.abs(x) - 0.5) < 1e-12 ? 0.5 : 0),
  r: x => (x > 0 ? x : 0),
  ramp: x => (x > 0 ? x : 0),
  tri: x => Math.max(0, 1 - Math.abs(x)),
  sinc: x => (Math.abs(x) < 1e-12 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)),
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  exp: Math.exp,
  ln: Math.log,
  log10: Math.log10,
  sqrt: Math.sqrt,
  abs: Math.abs,
  sign: Math.sign,
  sgn: Math.sign,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  mod: (a, b) => ((a % b) + b) % b,
  min: Math.min,
  max: Math.max,
  pow: Math.pow,
  atan2: Math.atan2,
  d: x => (Math.abs(x) < 1e-9 ? 1 : 0),
  delta: x => (Math.abs(x) < 1e-9 ? 1 : 0)
}

export const CONST = { pi: Math.PI, e: Math.E, inf: Infinity }

export const VARS = new Set(['t', 'n'])

export function normalize(src) {
  return unfa(src)
    .replace(/×|·|⋅/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–—]/g, '-')
    .replace(/π/g, 'pi')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\*\*/g, '^')
    .replace(/[\[\]]/g, m => (m === '[' ? '(' : ')'))
    .replace(/‌/g, '')
}

export function tokenize(src) {
  const out = []
  const re = /\s*(?:(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+)|([A-Za-z_Ͱ-Ͽ][A-Za-z0-9_]*)|(.))/gy
  let m
  while (re.lastIndex < src.length && (m = re.exec(src))) {
    if (m[1] !== undefined) out.push({ k: 'num', v: parseFloat(m[1]) })
    else if (m[2] !== undefined) out.push({ k: 'id', v: m[2] })
    else if (m[3] !== undefined && m[3].trim()) {
      if (!'+-*/^(),'.includes(m[3])) throw new ExprError(`نماد نامعتبر «${m[3]}»`)
      out.push({ k: 'op', v: m[3] })
    }
  }
  return out
}
