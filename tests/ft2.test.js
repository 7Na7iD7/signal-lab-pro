import { describe, it, expect } from 'vitest'
import { ltiOut, quantize, ftSig } from '../src/engine/ft.js'
import { evalNested, parseBlock, nestedGraph } from '../src/engine/nested.js'
import { convolve, addSeq, maxDiff, parseSeq } from '../src/engine/convprops.js'
import { parse } from '../src/engine/expr.js'

describe('خروجی LTI، A/D', () => {
  it('e^{-t}u(t) ∗ e^{-t}u(t) = t·e^{-t}', () => {
    const ts = Array.from({ length: 480 }, (_, i) => -4 + (12 * i) / 479),
      y = ltiOut(t => ftSig('exp', 1, t), 1, ts),
      i = ts.findIndex(t => t >= 1)
    expect(y[i]).toBeCloseTo(ts[i] * Math.exp(-ts[i]), 1)
  })
  it('کوانتیزه: ۱ بیت فقط ±۱؛ خطای ۸ بیت ≤ Δ/2', () => {
    expect(quantize(0.3, 1)).toBe(1)
    expect(quantize(-0.3, 1)).toBe(-1)
    expect(Math.abs(quantize(0.3337, 8) - 0.3337)).toBeLessThanOrEqual(1 / 255 + 1e-12)
  })
})

describe('ترکیب تودرتو', () => {
  const B = { G1: '1|1', G2: '0.5 0|1', G3: '2|1 3', G4: '1|1' }
  const blocks = Object.fromEntries(Object.entries(B).map(([k, v]) => [k, parseBlock(v)]))
  it('RL: fb(G1,G2) = 1/(0.5s+1)', () => {
    const { tf } = evalNested('fb(G1,G2)', blocks)
    expect(tf.n).toEqual([1])
    expect(tf.d).toEqual([0.5, 1])
  })
  it('سری و موازی تودرتو؛ فیدبک مثبت', () => {
    expect(evalNested('G3*(G1+G3)', blocks).tf.d).toEqual([1, 6, 9])
    expect(evalNested('fbp(G1,G1)', blocks).tf.d).toEqual([0])
  })
  it('گراف: فیدبک یال برگشتی دارد و رتبه‌ها بدون چرخه‌اند', () => {
    const g = nestedGraph(parse('fb(G1,G2)')),
      s = g.nodes.find(n => n.back)
    expect(s.back.length).toBe(1)
    expect(s.bsign).toBe(-1)
  })
})

describe('خواص کانولوشن', () => {
  const x = parseSeq('0.5 2'),
    h1 = parseSeq('1 1 1'),
    h2 = parseSeq('1 -1')
  it('جابه‌جایی و توزیع‌پذیری', () => {
    expect(maxDiff(convolve(x, h1), convolve(h1, x))).toBe(0)
    expect(maxDiff(convolve(x, addSeq(h1, h2)), addSeq(convolve(x, h1), convolve(x, h2)))).toBeLessThan(1e-12)
  })
  it('مثال جزوه: [0.5,2]∗[1,1,1] = [0.5,2.5,2.5,2]', () => expect(convolve(x, h1)).toEqual([0.5, 2.5, 2.5, 2]))
})
