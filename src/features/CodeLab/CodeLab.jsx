import { useEffect, useMemo, useRef, useState } from 'react'
import { useLab } from '../../app/store.js'
import { EXAMPLES } from '../../engine/examples.js'
import { highlight } from '../../engine/highlight.js'
import { KEY } from './storageKey.js'
import { useRunner } from './useRunner.js'
import CodeToolbar from './CodeToolbar.jsx'
import EditorPane from './EditorPane.jsx'
import OutputPane from './OutputPane.jsx'

export default function CodeLab() {
  const theme = useLab(s => s.theme)
  const [code, setCode] = useState(() => {
    try {
      return localStorage.getItem(KEY) || EXAMPLES[0].code
    } catch {
      return EXAMPLES[0].code
    }
  })
  const area = useRef(null)
  const pre = useRef(null)
  const gutter = useRef(null)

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

  const runner = useRunner(code, theme)
  const { phase, status, lines, result, fail, hasNumpy, run, stop } = runner
  const runRef = useRef(null)
  runRef.current = run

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
    <div className="codelab">
      <CodeToolbar
        busy={busy}
        stop={stop}
        run={run}
        setCode={setCode}
        phase={phase}
        status={status}
        result={result}
        hasNumpy={hasNumpy}
      />
      <div className="codegrid">
        <EditorPane
          gutter={gutter}
          count={count}
          pre={pre}
          html={html}
          area={area}
          code={code}
          setCode={setCode}
          sync={sync}
          onKey={onKey}
        />
        <OutputPane busy={busy} phase={phase} status={status} result={result} fail={fail} lines={lines} />
      </div>
    </div>
  )
}
