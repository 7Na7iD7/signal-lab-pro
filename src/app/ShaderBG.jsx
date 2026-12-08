import { useEffect, useRef } from 'react'

const FS = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.;a*=.5;}return v;}
void main(){vec2 u=gl_FragCoord.xy/r;vec2 p=(u-.5)*vec2(r.x/r.y,1.)*2.+(m-.5)*.35;
float a=fbm(p*1.2+vec2(t*.05,0.));float b=fbm(p*1.6+a*1.6-t*.04);
vec3 c=mix(vec3(.02,.03,.09),vec3(.08,.30,.85),smoothstep(.3,.8,b));
c+=vec3(.55,.2,.85)*smoothstep(.55,.95,a)*.5;c+=vec3(0.,.7,.6)*pow(b,4.)*.6;
c*=1.-.55*length(u-.5);gl_FragColor=vec4(c,1.);}`

// پس‌زمینه‌ی شیدر (GPU): شفق چندلایه که با ماوس کمی جابه‌جا می‌شود؛ اگر WebGL نبود، گرادیان CSS دیده می‌شود
export default function ShaderBG() {
  const ref = useRef()
  useEffect(() => {
    const c = ref.current, gl = c.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
    if (!gl) return
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    const pr = gl.createProgram()
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'))
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return
    gl.useProgram(pr)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const U = n => gl.getUniformLocation(pr, n), mouse = [0.5, 0.5], cur = [0.5, 0.5]
    let raf, vis = true
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const frame = ts => {
      const w = Math.max(2, Math.round(c.clientWidth * 0.5)), h = Math.max(2, Math.round(c.clientHeight * 0.5))
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h) }
      cur[0] += (mouse[0] - cur[0]) * 0.05; cur[1] += (mouse[1] - cur[1]) * 0.05
      gl.uniform2f(U('r'), w, h); gl.uniform1f(U('t'), ts / 1000); gl.uniform2f(U('m'), cur[0], cur[1])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (vis && !still) raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame) } })
    io.observe(c)
    const mv = e => { const r = c.getBoundingClientRect(); mouse[0] = (e.clientX - r.left) / r.width; mouse[1] = 1 - (e.clientY - r.top) / r.height }
    window.addEventListener('pointermove', mv); raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('pointermove', mv) }
  }, [])
  return <canvas ref={ref} className="sh-bg" aria-hidden="true" />
}
