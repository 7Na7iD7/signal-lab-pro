import { useEffect, useRef, useState } from 'react'
import { createStage } from '../stage/index.js'
import { buildConvolution } from './build/index.js'

export function useConvScene({ host, stage, data, cursor, theme }) {
  const group = useRef(null)
  const live = useRef({})
  const cur = useRef(cursor)
  cur.current = cursor
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const st = createStage(host.current, { camera: [-9, 8.5, 11], autoRotate: false })
    if (!st) {
      setFailed(true)
      return
    }
    stage.current = st
    st.tickers.add(() => live.current.update && live.current.update(cur.current))
    return () => {
      st.dispose()
      stage.current = null
      group.current = null
    }
  }, [])

  useEffect(() => {
    const st = stage.current
    if (!st || !data) return
    if (group.current) st.clear(group.current)
    const built = buildConvolution(host.current, data)
    group.current = built.group
    live.current = { update: built.update }
    built.update(cur.current)
    st.scene.add(built.group)
    st.invalidate()
  }, [data, theme])

  return failed
}
