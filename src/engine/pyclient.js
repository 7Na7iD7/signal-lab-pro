import PyWorker from './py.worker.js?worker&inline'

const CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'

let worker = null
let readyPromise = null
let pending = new Map()
let nextId = 1
let statusCb = () => {}

function spawn() {
  worker = new PyWorker()
  worker.onmessage = e => {
    const m = e.data
    if (m.type === 'status') statusCb(m.text)
    else if (m.type === 'ready') pending.get('init')?.resolve({ numpy: m.numpy })
    else if (m.type === 'fail') pending.get('init')?.reject(new Error(m.text))
    else if (m.type === 'out') pending.get(m.id)?.onOut?.(m)
    else if (m.type === 'done') pending.get(m.id)?.resolve(m)
  }
  worker.onerror = e => {
    pending.get('init')?.reject(new Error(e.message || 'worker error'))
  }
}

async function pickBase() {
  if (typeof window === 'undefined') return CDN
  if (window.__PYODIDE_URL__) return window.__PYODIDE_URL__
  try {
    const u = new URL('pyodide/', document.baseURI).href
    const r = await fetch(u + 'pyodide.mjs', { method: 'HEAD' })
    if (r.ok && !(r.headers.get('content-type') || '').includes('html')) return u
  } catch {}
  return CDN
}

export function loadPython(onStatus) {
  if (onStatus) statusCb = onStatus
  if (readyPromise) return readyPromise
  if (!worker) spawn()
  readyPromise = new Promise((resolve, reject) => {
    pending.set('init', { resolve, reject })
    pickBase().then(base => worker.postMessage({ type: 'init', base }))
  }).catch(err => {
    readyPromise = null
    if (worker) worker.terminate()
    worker = null
    throw err
  })
  return readyPromise
}

export async function runPython(code, theme, onOut) {
  await loadPython()
  const id = nextId++
  return new Promise((resolve, reject) => {
    pending.set(id, {
      onOut,
      resolve: r => {
        pending.delete(id)
        resolve(r)
      },
      reject
    })
    worker.postMessage({ type: 'run', id, code, theme })
  })
}

export function stopPython() {
  for (const [k, v] of pending) if (k !== 'init') v.reject?.(new Error('stopped'))
  pending = new Map()
  if (worker) worker.terminate()
  worker = null
  readyPromise = null
}

export const isLoaded = () => !!readyPromise
