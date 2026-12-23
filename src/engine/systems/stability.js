export function testStability(system) {
  const dom = system.domain
  const sup = (y, W) => {
    let m = 0
    if (dom === 'ct') {
      for (let t = -W; t <= W; t += W / 400) {
        const v = Math.abs(y(t))
        m = Number.isNaN(v) ? Infinity : Math.max(m, v)
      }
    } else {
      for (let n = -W; n <= W; n++) {
        const v = Math.abs(y(n))
        m = Number.isNaN(v) ? Infinity : Math.max(m, v)
      }
    }
    return m
  }
  const bounded = []
  for (let c = -10; c <= 10; c++) {
    bounded.push(() => c)
    bounded.push(t => (t >= 0 ? c : 0))
  }
  bounded.push(
    t => Math.sin(1.3 * t),
    t => (Math.sin(0.7 * t) >= 0 ? 1 : -1),
    t => Math.cos(0.4 * t)
  )
  let unstable = false
  let worst = 0
  let growEvid = null
  for (const b of bounded) {
    const y = system.apply(b)
    const a = sup(y, dom === 'ct' ? 10 : 20)
    const c = sup(y, dom === 'ct' ? 40 : 80)
    if (!Number.isFinite(c) || c > 1e5 || (c > 25 && c > 2.2 * a)) {
      unstable = true
      if (!growEvid || c > worst) {
        worst = c
        growEvid = { input: b, y }
      }
    }
  }
  return { ok: !unstable, evidence: growEvid }
}
