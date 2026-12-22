import { useEffect, useRef, useState } from 'react'

export function useInView() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    if (seen) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { rootMargin: '0px 0px -8% 0px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [seen])
  return [ref, seen]
}

export default function Reveal({ children, delay = 0, className = '', as: Tag = 'div', ...rest }) {
  const [ref, seen] = useInView()
  return (
    <Tag ref={ref} className={`x-rv${seen ? ' in' : ''} ${className}`} style={{ '--d': `${delay}s` }} {...rest}>
      {children}
    </Tag>
  )
}

export function Head({ eyebrow, title, text }) {
  return (
    <Reveal className="x-head">
      <span className="x-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </Reveal>
  )
}

export function Counter({ value }) {
  const [ref, seen] = useInView()
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (!seen) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(value)
    let raf, start
    const tick = now => {
      start ??= now
      const p = Math.min(1, (now - start) / 1400)
      setShown(Math.round(value * (1 - (1 - p) ** 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, value])
  return <b ref={ref}>{shown.toLocaleString('fa-IR')}</b>
}
