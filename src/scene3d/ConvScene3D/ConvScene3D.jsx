import useConvScene3D1 from './useConvScene3D1.js'
import ConvScene3DView1 from './ConvScene3DView1.jsx'
import { useEffect, useRef, useState } from 'react'

import { createStage, cssColor, line, arrowAxis, textSprite } from '../stage.js'
import { useLab } from '../../app/store.js'

export default function ConvScene3D({ data, cursor, height = 400 }) {
  const host = useRef(null)
  const stage = useRef(null)
  const group = useRef(null)
  const live = useRef({})
  const cur = useRef(cursor)
  cur.current = cursor
  const [failed, setFailed] = useState(false)
  const theme = useLab(s => s.theme)

  useEffect(() => {
    const st = createStage(host.current, { camera: [-9, 8.5, 11], autoRotate: false })
    if (!st) {
      setFailed(true)
      return
    }
    stage.current = st
    const tick = () => {
      const lv = live.current
      if (lv.update) lv.update(cur.current)
    }
    st.tickers.add(tick)
    return () => {
      st.dispose()
      stage.current = null
      group.current = null
    }
  }, [])

  const {  } = useConvScene3D1({ stage, data, group, host, live, cur, theme })

  return (
    <ConvScene3DView1 height={height} host={host} failed={failed} stage={stage} />
  )
}
