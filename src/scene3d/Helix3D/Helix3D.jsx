import { useEffect, useRef, useState } from 'react'
import { useLab } from '../../app/store.js'
import Toolbar3D from '../Toolbar3D.jsx'
import { createStage } from '../stage/index.js'
import { buildHelix } from './build.js'
import { moveCursor } from './cursor.js'

export default function Helix3D({ curves, height = 380, labels = ['t', 'Re', 'Im'], hint }) {
  const host = useRef(null)
  const stage = useRef(null)
  const group = useRef(null)
  const live = useRef({ n: 0, mark: null })
  const [failed, setFailed] = useState(false)
  const theme = useLab(s => s.theme)

  useEffect(() => {
    const st = createStage(host.current, { camera: [9.5, 5, 11], autoRotate: true })
    if (!st) {
      setFailed(true)
      return
    }
    stage.current = st
    st.tickers.add((dt, t) => moveCursor(live.current, t))
    return () => {
      st.dispose()
      stage.current = null
      group.current = null
    }
  }, [])

  useEffect(() => {
    const st = stage.current
    if (!st) return
    if (group.current) st.clear(group.current)
    const built = buildHelix(host.current, curves, labels)
    group.current = built.group
    live.current = built.live
    st.scene.add(built.group)
    st.invalidate()
  }, [curves, theme, labels[0], labels[1], labels[2]])

  return (
    <div className="scene" style={{ height }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      {failed && <div className="nogl">مرورگر شما WebGL را پشتیبانی نمی‌کند؛ نمایش سه‌بعدی در دسترس نیست.</div>}
      {!failed && <span className="hint">{hint || 'بکش تا بچرخد · چرخ ماوس: نزدیک و دور'}</span>}
      {!failed && <Toolbar3D stage={stage} />}
    </div>
  )
}
