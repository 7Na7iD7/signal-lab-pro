import CodeLabView1 from './CodeLabView1.jsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLab } from '../../app/store.js'

import { EXAMPLES } from '../../engine/examples.js'
import { highlight } from '../../engine/highlight.js'
import { loadPython, runPython, stopPython } from '../../engine/pyclient.js'
import { KEY, Figure } from './storage.jsx'

export default function CodeLab() {
  const theme = useLab(s => s.theme)
  const [code, setCode] = useState(() => {
    try {
      return localStorage.getItem(KEY) || EXAMPLES[0].code
    } catch {
      return EXAMPLES[0].code
    }
  })
  const [phase, setPhase] = useState('idle')
  const [status, setStatus] = useState('')
  const [lines, setLines] = useState([])
  const [result, setResult] = useState(null)
  const [fail, setFail] = useState('')
  const [hasNumpy, setHasNumpy] = useState(null)
  const area = useRef(null)
  const pre = useRef(null)
  const gutter = useRef(null)
  const runRef = useRef(null)

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        localStorage.setItem(KEY, code)
      } catch {
        return
      }
    }, 400)
    return () => clearTimeout(id)
  }, [code])

  const html = useMemo(() => highlight(code), [code])
  const count = code.split('\n').length

  const sync = () => {
    if (!area.current) return
    pre.current.scrollTop = area.current.scrollTop
    pre.current.scrollLeft = area.current.scrollLeft
    gutter.current.scrollTop = area.current.scrollTop
  }

  const run = async () => {
    if (phase === 'running' || phase === 'loading') return
    setFail('')
    setLines([])
    setResult(null)
    try {
      setPhase('loading')
      setStatus('آماده‌سازی…')
      const info = await loadPython(setStatus)
      setHasNumpy(info.numpy)
      setPhase('running')
      const r = await runPython(code, theme, m => setLines(l => [...l, m]))
      setResult(r)
      setPhase('idle')
    } catch (e) {
      if (e.message === 'stopped') {
        setPhase('idle')
        setLines(l => [...l, { stream: 'err', text: 'اجرا متوقف شد' }])
      } else {
        setFail(`اتصال برقرار نشد یا موتور Python بارگذاری نشد. اینترنت را بررسی و دوباره امتحان کن. (${e.message})`)
        setPhase('idle')
      }
    }
  }
  runRef.current = run

  const stop = () => {
    stopPython()
    setPhase('idle')
    setStatus('')
    setLines(l => [...l, { stream: 'err', text: 'اجرا متوقف شد؛ دفعه‌ی بعد موتور دوباره بارگذاری می‌شود' }])
  }

  const onKey = e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      runRef.current()
      return
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      const t = e.target
      const a = t.selectionStart
      const b = t.selectionEnd
      const next = code.slice(0, a) + '    ' + code.slice(b)
      setCode(next)
      requestAnimationFrame(() => {
        t.selectionStart = t.selectionEnd = a + 4
      })
    }
  }

  const busy = phase !== 'idle'

  return (
    <CodeLabView1 busy={busy} stop={stop} run={run} setCode={setCode} phase={phase} status={status} result={result} hasNumpy={hasNumpy} gutter={gutter} count={count} pre={pre} html={html} area={area} code={code} sync={sync} onKey={onKey} fail={fail} lines={lines} />
  )
}
