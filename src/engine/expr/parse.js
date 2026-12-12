import { tokenize, normalize, ExprError } from './errors.js'

export function parse(source) {
  const toks = tokenize(normalize(source))
  if (!toks.length) throw new ExprError('عبارت خالی است')
  let i = 0
  const peek = () => toks[i]
  const isOp = v => toks[i] && toks[i].k === 'op' && toks[i].v === v
  const eat = v => {
    if (!isOp(v)) throw new ExprError(`به‌جای این‌جا «${v}» لازم است`)
    i++
  }
  const startsOperand = () => {
    const t = peek()
    return t && (t.k === 'num' || t.k === 'id' || (t.k === 'op' && t.v === '('))
  }
  function expr() {
    let l = term()
    while (isOp('+') || isOp('-')) {
      const o = toks[i++].v
      l = { k: 'bin', o, l, r: term() }
    }
    return l
  }
  function term() {
    let l = unary()
    for (;;) {
      if (isOp('*') || isOp('/')) {
        const o = toks[i++].v
        l = { k: 'bin', o, l, r: unary() }
      } else if (startsOperand()) l = { k: 'bin', o: '*', l, r: unary() }
      else break
    }
    return l
  }
  function unary() {
    if (isOp('-')) {
      i++
      return { k: 'neg', x: unary() }
    }
    if (isOp('+')) {
      i++
      return unary()
    }
    return power()
  }
  function power() {
    const b = primary()
    if (isOp('^')) {
      i++
      return { k: 'bin', o: '^', l: b, r: unary() }
    }
    return b
  }
  function primary() {
    const t = peek()
    if (!t) throw new ExprError('عبارت ناتمام است')
    if (t.k === 'num') {
      i++
      return { k: 'num', v: t.v }
    }
    if (t.k === 'id') {
      i++
      if (isOp('(')) {
        i++
        const a = []
        if (!isOp(')')) {
          a.push(expr())
          while (isOp(',')) {
            i++
            a.push(expr())
          }
        }
        eat(')')
        return { k: 'call', n: t.v, a }
      }
      return { k: 'id', n: t.v }
    }
    if (isOp('(')) {
      i++
      const e = expr()
      eat(')')
      return e
    }
    throw new ExprError(`نماد «${t.v}» این‌جا مجاز نیست`)
  }
  const ast = expr()
  if (i < toks.length) throw new ExprError(`بعد از پایان عبارت چیزی اضافه است: «${toks[i].v}»`)
  return ast
}
