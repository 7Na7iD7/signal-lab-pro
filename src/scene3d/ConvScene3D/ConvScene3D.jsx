import { useRef } from 'react'
import { useLab } from '../../app/store.js'
import Toolbar3D from '../Toolbar3D.jsx'
import { useConvScene } from './useConvScene.js'

export default function ConvScene3D({ data, cursor, height = 400 }) {
  const host = useRef(null)
  const stage = useRef(null)
  const theme = useLab(s => s.theme)
  const failed = useConvScene({ host, stage, data, cursor, theme })
  return (
    <div className="scene" style={{ height }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      {failed && <div className="nogl">مرورگر شما WebGL را پشتیبانی نمی‌کند؛ نمایش سه‌بعدی در دسترس نیست.</div>}
      {!failed && <Toolbar3D stage={stage} />}
      {!failed && (
        <span className="hint">
          ارتفاع = x · h(جابه‌جا‌شده) ؛ مجموع هر برش (صفحه‌ی کهربایی) همان y در منحنی آبی کنار صحنه است
        </span>
      )}
    </div>
  )
}
