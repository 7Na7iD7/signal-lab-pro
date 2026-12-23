import { PYLAB } from './pylab.js'

let py = null
let hasNumpy = false
const post = m => self.postMessage(m)

function cleanError(msg) {
  const lines = String(msg).split('\n')
  const first = lines.findIndex(l => l.includes('<exec>'))
  const head = lines.findIndex(l => l.startsWith('Traceback'))
  if (first < 0) return lines.slice(-6).join('\n')
  return [lines[head >= 0 ? head : 0], ...lines.slice(first)].join('\n').trim()
}

self.onmessage = async e => {
  const m = e.data
  if (m.type === 'init') {
    try {
      post({ type: 'status', text: 'بارگذاری موتور Python…' })
      const load = new Function('u', 'return import(u)')
      const mod = await load(m.base + 'pyodide.mjs')
      py = await mod.loadPyodide({ indexURL: m.base })
      post({ type: 'status', text: 'بارگذاری numpy، scipy و matplotlib…' })
      try {
        await py.loadPackage(['numpy', 'scipy', 'matplotlib'])
        hasNumpy = true
      } catch {
        hasNumpy = false
      }
      py.runPython(PYLAB)
      if (hasNumpy) py.runPython('import lab; lab._prepare()')
      post({ type: 'ready', numpy: hasNumpy })
    } catch (err) {
      post({ type: 'fail', text: String((err && err.message) || err) })
    }
    return
  }
  if (m.type === 'run') {
    const t0 = performance.now()
    let error = null
    let result = { figs: [], images: [] }
    py.setStdout({ batched: s => post({ type: 'out', id: m.id, stream: 'out', text: s }) })
    py.setStderr({ batched: s => post({ type: 'out', id: m.id, stream: 'err', text: s }) })
    const globals = py.globals.get('dict')()
    try {
      py.runPython(`import lab; lab._reset(${JSON.stringify(m.theme)})`)
      try {
        await py.loadPackagesFromImports(m.code)
      } catch {
        post({ type: 'out', id: m.id, stream: 'err', text: 'بارگذاری بعضی بسته‌ها انجام نشد' })
      }
      await py.runPythonAsync(m.code, { globals })
    } catch (err) {
      error = cleanError((err && err.message) || err)
    }
    try {
      result = JSON.parse(py.runPython('import lab; lab._collect()'))
    } catch (err) {
      if (!error) error = cleanError((err && err.message) || err)
    }
    globals.destroy()
    post({
      type: 'done',
      id: m.id,
      error,
      figs: result.figs,
      images: result.images,
      ms: Math.round(performance.now() - t0)
    })
  }
}
