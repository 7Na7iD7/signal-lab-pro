export const PROP_META = [
  { id: 'additive', title: 'جمع‌پذیری', rule: 'T[x₁+x₂] = y₁+y₂', group: 'خطی بودن' },
  { id: 'homogeneous', title: 'همگنی', rule: 'T[k·x] = k·y', group: 'خطی بودن' },
  { id: 'timeInvariant', title: 'تغییرناپذیری با زمان', rule: 'x(t−t₀) → y(t−t₀)', group: 'زمان' },
  { id: 'memoryless', title: 'بی‌حافظه بودن', rule: 'y(t₀) فقط به x(t₀) وابسته است', group: 'حافظه' },
  { id: 'causal', title: 'علّی بودن', rule: 'y(t₀) به x(t>t₀) وابسته نیست', group: 'علیت' },
  { id: 'stable', title: 'پایداری (تجربی)', rule: 'ورودی کراندار ⇒ خروجی کراندار', group: 'پایداری' }
]

export function summary(res) {
  return {
    linear: res.linear.ok,
    timeInvariant: res.timeInvariant.ok,
    memoryless: res.memoryless.ok,
    causal: res.causal.ok,
    stable: res.stable.ok,
    lti: res.linear.ok && res.timeInvariant.ok
  }
}
