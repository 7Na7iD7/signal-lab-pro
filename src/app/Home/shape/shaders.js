export const VERT = `
uniform float uTime;
uniform float uReveal;
uniform float uPx;
uniform vec3 uW;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
varying vec3 vColor;
varying float vA;
const float TAU = 6.2831853;

void main() {
  float u = position.x;
  float v = position.y;

  vec3 a = vec3((u - 0.5) * 7.0, 0.0, (v - 0.5) * 7.0);
  float r = length(a.xz);
  float k = r * 3.6 + 0.0001;
  float ring = sin(r * 3.6 - uTime * 2.2);
  a.y = 2.5 * sin(k) / k * (0.93 + 0.07 * sin(uTime * 1.4)) + 0.17 * ring * smoothstep(0.6, 1.8, r) - 0.7;
  float fa = smoothstep(3.55, 1.7, r);
  float ha = clamp(1.0 - r / 2.6, 0.0, 1.0);

  float th = u * TAU * 2.6 - uTime * 1.1 + v * 3.4;
  float env = exp(-pow((u - 0.5) * 2.7, 2.0));
  float rad = (0.1 + 1.95 * env) * (0.3 + 0.7 * v);
  vec3 b = vec3((u - 0.5) * 7.6, rad * cos(th), rad * sin(th));
  float fb = smoothstep(0.0, 0.14, u) * smoothstep(1.0, 0.86, u);
  float hb = env * smoothstep(0.15, 1.0, v);

  float p = u * TAU;
  float q = v * TAU;
  float tube = 0.78 + 0.26 * sin(5.0 * p + 2.0 * q - uTime * 1.5);
  vec3 c = vec3((2.15 + tube * cos(q)) * cos(p), tube * sin(q), (2.15 + tube * cos(q)) * sin(p));
  float fc = 0.85;
  float hc = clamp((tube - 0.52) / 0.52, 0.0, 1.0);

  vec3 pos = a * uW.x + b * uW.y + c * uW.z;
  float h = ha * uW.x + hb * uW.y + hc * uW.z;
  float fade = fa * uW.x + fb * uW.y + fc * uW.z;

  vec3 cool = mix(uC3, uC2, smoothstep(0.0, 0.45, h));
  vColor = mix(cool, uC1, smoothstep(0.4, 0.8, h));
  float flow = fract(u - uTime * 0.12 + v * 3.0);
  float spark = smoothstep(0.1, 0.0, min(flow, 1.0 - flow));
  vA = fade * (0.55 + 0.45 * spark) * smoothstep(u - 0.12, u, uReveal);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = uPx * (1.0 + spark * 1.6) * (12.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`
export const LINE_FRAG = `
uniform float uAlpha;
varying vec3 vColor;
varying float vA;
void main() {
  gl_FragColor = vec4(vColor, vA * uAlpha);
}`
export const DOT_FRAG = `
uniform float uAlpha;
varying vec3 vColor;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vColor, smoothstep(0.5, 0.15, d) * vA * uAlpha);
}`
