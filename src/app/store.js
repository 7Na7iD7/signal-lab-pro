import { create } from 'zustand'
import { defaultParams } from '../engine/signals.js'

export const TABS = [
  { id: 'signals', label: 'سیگنال‌ها', en: 'SIGNALS', key: '1' },
  { id: 'systems', label: 'سیستم‌ها', en: 'SYSTEMS', key: '2' },
  { id: 'conv', label: 'کانولوشن', en: 'CONVOLUTION', key: '3' },
  { id: 'fourier', label: 'سری فوریه', en: 'FOURIER', key: '4' },
  { id: 'epi', label: 'چرخ‌های فوریه', en: 'EPICYCLES', key: '5' },
  { id: 'code', label: 'کد Python', en: 'CODE', key: '6' }
]

const initial = {
  tab: 'signals',
  theme: 'dark',
  assistantOpen: false,
  welcomeOpen: (() => {
    try {
      return !localStorage.getItem('signal-lab-welcomed')
    } catch {
      return true
    }
  })(),
  sig: {
    domain: 'ct',
    base: 'sinstep',
    A: 1,
    t0: 0,
    flip: false,
    scale: 1,
    params: defaultParams('sinstep'),
    src: '2*delta(t) + delta(t-1) - 3*delta(t+2)',
    evenOdd: false,
    sampling: false,
    Ts: 0.5
  },
  sys: {
    domain: 'ct',
    id: 'ct-affine-delay',
    custom: '',
    useCustom: false,
    connect: false,
    kind: 'series',
    other: 'ct-int',
    prop: 'timeInvariant'
  },
  conv: {
    mode: 'dt',
    preset: 'notes-2',
    params: { a: 0.8 },
    n: 3,
    t: 2,
    playing: false,
    speed: 1,
    custom: false,
    cx: 'u(n) - u(n-4)',
    ch: '0.8^n * u(n)',
    show3d: true
  },
  four: {
    wave: 'square',
    T: 1,
    params: { d: 0.25 },
    src: 'T/2 - abs(t - T/2)',
    N: 7,
    filter: 'none',
    fparams: {},
    f0: 220,
    showPhase: false,
    sweep: false,
    audio: 'off'
  },
  epi: {
    shape: 'heart',
    count: 30,
    speed: 1,
    trail: true,
    circles: true,
    view3d: false,
    custom: null
  }
}

export const useLab = create(set => ({
  ...initial,
  setTab: tab => set({ tab }),
  setTheme: theme => set({ theme }),
  openAssistant: assistantOpen => set({ assistantOpen }),
  setWelcome: welcomeOpen => set({ welcomeOpen }),
  patch: (slice, obj) => set(s => ({ [slice]: { ...s[slice], ...obj } })),
  apply: list =>
    set(s => {
      const next = {}
      for (const it of list) {
        if (it.tab) next.tab = it.tab
        if (it.theme) next.theme = it.theme
        if (it.slice) next[it.slice] = { ...(next[it.slice] || s[it.slice]), ...it.patch }
      }
      return next
    })
}))

export const initialState = initial
