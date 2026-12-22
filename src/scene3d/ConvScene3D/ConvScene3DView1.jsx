import Toolbar3D from '../Toolbar3D.jsx'

export default function ConvScene3DView1({ height, host, failed, stage }) {
  return (
    <div className="scene" style={{ height }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      {failed && <div className="nogl">مرورگر شما WebGL را پشتیبانی نمی‌کند؛ نمایش سه‌بعدی در دسترس نیست.</div>}
      {!failed && <Toolbar3D stage={stage} />}
      {!failed && (
        <span className="hint">
          ارتفاع = x · h(جابه‌جا‌شده) ؛ مجموع هر برش (صفحه‌ی کهربایی) همان y در منحنی آبی کنار صحنه است
        </span>
      )}
    </div>
  )
}
