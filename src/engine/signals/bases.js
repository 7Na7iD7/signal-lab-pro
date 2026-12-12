import { step } from './basics.js'

export const BASES = [
  {
    id: 'step',
    name: 'پله واحد',
    sym: 'u',
    params: [],
    f: t => step(t),
    tex: 'u(t)'
  },
  {
    id: 'pulse',
    name: 'پالس',
    sym: 'p',
    params: [{ k: 'W', label: 'پهنا', min: 0.5, max: 6, step: 0.5, def: 1 }],
    f: (t, p) => (t >= 0 && t < p.W ? 1 : 0),
    tex: 'u(t) − u(t − W)'
  },
  {
    id: 'impulse',
    name: 'ضربه',
    sym: 'δ',
    params: [],
    f: () => 0,
    impulse: true,
    tex: 'δ(t)'
  },
  {
    id: 'exp',
    name: 'نمایی حقیقی',
    sym: 'e',
    params: [{ k: 'b', label: 'نرخ b', min: -2, max: 1, step: 0.1, def: 0.4 }],
    f: (t, p) => Math.exp(p.b * t),
    tex: 'e^(bt)'
  },
  {
    id: 'sin',
    name: 'سینوسی',
    sym: 'sin',
    params: [{ k: 'w', label: 'فرکانس ω', min: 0.2, max: 12, step: 0.1, def: 3 }],
    f: (t, p) => Math.sin(p.w * t),
    tex: 'sin(ωt)'
  },
  {
    id: 'cos',
    name: 'کسینوسی',
    sym: 'cos',
    params: [{ k: 'w', label: 'فرکانس ω', min: 0.2, max: 12, step: 0.1, def: 3 }],
    f: (t, p) => Math.cos(p.w * t),
    tex: 'cos(ωt)'
  },
  {
    id: 'ramp',
    name: 'شیب',
    sym: 'r',
    params: [],
    f: t => (t > 0 ? t : 0),
    tex: 'r(t) = t·u(t)'
  },
  {
    id: 'sinstep',
    name: 'سینوسی وله',
    sym: 'sin·u',
    params: [{ k: 'w', label: 'فرکانس ω', min: 0.2, max: 12, step: 0.1, def: 3 }],
    f: (t, p) => Math.sin(p.w * t) * step(t),
    tex: 'sin(ωt)·u(t)'
  },
  {
    id: 'sinexp',
    name: 'سینوسی نمایی وله',
    sym: 'sin·e·u',
    params: [
      { k: 'w', label: 'فرکانس ω', min: 0.2, max: 12, step: 0.1, def: 4 },
      { k: 'b', label: 'نرخ b', min: -1.5, max: 0.5, step: 0.05, def: -0.35 }
    ],
    f: (t, p) => Math.sin(p.w * t) * Math.exp(p.b * t) * step(t),
    tex: 'e^(bt)·sin(ωt)·u(t)'
  },
  {
    id: 'sinc',
    name: 'سینک',
    sym: 'sinc',
    params: [],
    f: t => (Math.abs(t) < 1e-12 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t)),
    tex: 'sin(πt)/(πt)'
  },
  {
    id: 'tri',
    name: 'مثلثی',
    sym: 'Λ',
    params: [],
    f: t => Math.max(0, 1 - Math.abs(t)),
    tex: 'Λ(t)'
  },
  {
    id: 'cexp',
    name: 'نمایی مختلط',
    sym: 'e^st',
    complex: true,
    params: [
      { k: 'a', label: 'قسمت حقیقی a', min: -1, max: 0.5, step: 0.05, def: -0.1 },
      { k: 'w', label: 'قسمت موهومی b', min: 0.5, max: 8, step: 0.1, def: 3 }
    ],
    f: (t, p) => Math.exp(p.a * t) * Math.cos(p.w * t),
    fim: (t, p) => Math.exp(p.a * t) * Math.sin(p.w * t),
    tex: 'e^((a+jb)t)'
  },
  {
    id: 'custom',
    name: 'عبارت دلخواه',
    sym: 'f(t)',
    params: [],
    custom: true,
    f: () => 0,
    tex: 'f(t)'
  }
]
