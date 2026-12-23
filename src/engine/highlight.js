const KEYWORDS = new Set([
  'and',
  'as',
  'assert',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'False',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'None',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'True',
  'try',
  'while',
  'with',
  'yield'
])
const BUILTIN = new Set([
  'print',
  'range',
  'len',
  'sum',
  'min',
  'max',
  'abs',
  'enumerate',
  'zip',
  'list',
  'dict',
  'float',
  'int',
  'str',
  'map',
  'sorted'
])

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function highlight(code) {
  const re =
    /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d+\.?\d*(?:[eE][+-]?\d+)?\b)|([A-Za-z_]\w*)/g
  let out = ''
  let last = 0
  let m
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index))
    const t = m[0]
    if (m[1]) out += `<span class="hc">${esc(t)}</span>`
    else if (m[2]) out += `<span class="hs">${esc(t)}</span>`
    else if (m[3]) out += `<span class="hn">${esc(t)}</span>`
    else if (KEYWORDS.has(t)) out += `<span class="hk">${t}</span>`
    else if (BUILTIN.has(t)) out += `<span class="hb">${t}</span>`
    else out += t
    last = m.index + t.length
  }
  return out + esc(code.slice(last)) + '\n'
}
