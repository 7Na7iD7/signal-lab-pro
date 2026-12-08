import { useEffect, useRef } from 'react'

// فرمول با KaTeX؛ کتابخانه و فونت‌ها فقط با اولین فرمول بارگذاری می‌شوند
export default function Tex({ children, block = true }) {
  const ref = useRef()
  useEffect(() => {
    let dead = false
    Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([k]) => {
      if (!dead && ref.current) k.default.render(children, ref.current, { displayMode: block, throwOnError: false })
    })
    return () => { dead = true }
  }, [children, block])
  return <div ref={ref} dir="ltr" className="tex" aria-label={children} />
}
