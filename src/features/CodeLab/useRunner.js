import { useState } from 'react'
import { loadPython, runPython, stopPython } from '../../engine/pyclient.js'

// Loads Pyodide on demand, runs the code and collects console output and figures.
export function useRunner(code, theme) {
  const [phase, setPhase] = useState('idle')
  const [status, setStatus] = useState('')
  const [lines, setLines] = useState([])
  const [result, setResult] = useState(null)
  const [fail, setFail] = useState('')
  const [hasNumpy, setHasNumpy] = useState(null)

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

  const stop = () => {
    stopPython()
    setPhase('idle')
    setStatus('')
    setLines(l => [...l, { stream: 'err', text: 'اجرا متوقف شد؛ دفعه‌ی بعد موتور دوباره بارگذاری می‌شود' }])
  }

  return { phase, status, lines, result, fail, hasNumpy, run, stop }
}
