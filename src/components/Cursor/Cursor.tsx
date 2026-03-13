import { useEffect, useRef } from 'react'
import './Cursor.css'

const Cursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const cursor = cursorRef.current
    const dot = dotRef.current
    if (!cursor || !dot) return

    let mouseX = 0
    let mouseY = 0
    let cursorX = 0
    let cursorY = 0
    let raf: number

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`
    }

    const animate = () => {
      cursorX += (mouseX - cursorX) * 0.22
      cursorY += (mouseY - cursorY) * 0.22

      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`
      raf = requestAnimationFrame(animate)
    }

    raf = requestAnimationFrame(animate)
    document.addEventListener('mousemove', onMouseMove)

    const handleEnter = (e: Event) => {
      const target = e.currentTarget as HTMLElement
      const type = target.getAttribute('data-cursor')
      if (type === 'disable') cursor.classList.add('cursor-disable')
      if (type === 'icons') cursor.classList.add('cursor-icons')
    }

    const handleLeave = (e: Event) => {
      const target = e.currentTarget as HTMLElement
      const type = target.getAttribute('data-cursor')
      if (type === 'disable') cursor.classList.remove('cursor-disable')
      if (type === 'icons') cursor.classList.remove('cursor-icons')
    }

    const targets = document.querySelectorAll('[data-cursor]')
    targets.forEach((el) => {
      el.addEventListener('mouseenter', handleEnter)
      el.addEventListener('mouseleave', handleLeave)
    })

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('mousemove', onMouseMove)
      targets.forEach((el) => {
        el.removeEventListener('mouseenter', handleEnter)
        el.removeEventListener('mouseleave', handleLeave)
      })
    }
  }, [])

  return (
    <>
      <div ref={cursorRef} className="cursor-main" />
      <div ref={dotRef} className="cursor-dot" />
    </>
  )
}

export default Cursor