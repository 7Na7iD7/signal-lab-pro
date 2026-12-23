import { lazy } from 'react'
import { useLab, TABS } from '../store.js'

export const SignalLab = lazy(() => import('../../features/SignalLab/SignalLab.jsx'))

export const SystemLab = lazy(() => import('../../features/SystemLab/SystemLab.jsx'))

export const ConvLab = lazy(() => import('../../features/ConvLab/ConvLab.jsx'))

export const FourierLab = lazy(() => import('../../features/FourierLab/FourierLab.jsx'))

export const CodeLab = lazy(() => import('../../features/CodeLab/CodeLab.jsx'))

export const FTLab = lazy(() => import('../../features/FTLab/FTLab.jsx'))

export const ConvProps = lazy(() => import('../../features/ConvProps/ConvProps.jsx'))

export const PhysLab = lazy(() => import('../../features/PhysLab/PhysLab.jsx'))

export const BlockLab = lazy(() => import('../../features/BlockLab/BlockLab.jsx'))

export const VIEWS = {
  signals: SignalLab,
  systems: SystemLab,
  conv: ConvLab,
  fourier: FourierLab,
  ft: FTLab,
  blk: BlockLab,
  phys: PhysLab,
  cprop: ConvProps,
  code: CodeLab
}

export const IDS = new Set(['home', ...TABS.map(t => t.id)])

export const SITE = 'آزمایشگاه سیگنال و سیستم'

export function Logo() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 26 26"
      fill="none"
      stroke="var(--hi)"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M2 13c3-10 6-10 9 0s6 10 9 0 3-5 4-4" />
      <path d="M2 13h22" stroke="var(--axis)" strokeWidth="1" />
    </svg>
  )
}

export function Pager({ tab }) {
  const setTab = useLab(s => s.setTab)
  const i = TABS.findIndex(t => t.id === tab)
  if (i < 0) return null
  const prev = TABS[i - 1]
  const next = TABS[i + 1]
  return (
    <nav className="pager" aria-label="بخش قبلی و بعدی">
      {prev ? (
        <button onClick={() => setTab(prev.id)}>
          <small>→ بخش قبلی</small>
          <b>{prev.label}</b>
        </button>
      ) : (
        <button onClick={() => setTab('home')}>
          <small>→ بازگشت</small>
          <b>صفحه‌ی اصلی</b>
        </button>
      )}
      {next ? (
        <button className="nx" onClick={() => setTab(next.id)}>
          <small>بخش بعدی ←</small>
          <b>{next.label}</b>
        </button>
      ) : (
        <button className="nx" onClick={() => setTab('home')}>
          <small>پایان مسیر ←</small>
          <b>صفحه‌ی اصلی</b>
        </button>
      )}
    </nav>
  )
}
