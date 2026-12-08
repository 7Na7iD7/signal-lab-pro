// دانلود Pyodide + numpy/scipy/matplotlib در public/pyodide (یک‌بار با اینترنت اجرا کن)
import { mkdir, writeFile } from 'node:fs/promises'
const V = '0.26.4'
const BASE = `https://cdn.jsdelivr.net/pyodide/v${V}/full/`
const OUT = new URL('../public/pyodide/', import.meta.url)
await mkdir(OUT, { recursive: true })
const get = async f => {
  const r = await fetch(BASE + f)
  if (!r.ok) throw new Error(`${f}: ${r.status}`)
  return Buffer.from(await r.arrayBuffer())
}
const save = async f => { await writeFile(new URL(f, OUT), await get(f)); console.log('✓', f) }
for (const f of ['pyodide.mjs', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) await save(f)
const lock = JSON.parse((await get('pyodide-lock.json')).toString())
const need = new Set()
const add = n => {
  n = n.toLowerCase()
  if (need.has(n) || !lock.packages[n]) return
  need.add(n)
  lock.packages[n].depends.forEach(add)
}
;['numpy', 'scipy', 'matplotlib'].forEach(add)
for (const n of need) await save(lock.packages[n].file_name)
console.log(`\nتمام شد: ${need.size} بسته. حالا «npm run build» بزن؛ تب کد بدون اینترنت هم کار می‌کند.`)
