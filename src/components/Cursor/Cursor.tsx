import { useEffect, useRef } from 'react'
import './Cursor.css'

const Cursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const cursor = cursorRef.current
    const dot = dotRef.current
    if (!cursor || !dot) return

    let mouseX = 0, mouseY = 0
    let cursorX = 0, cursorY = 0
    let raf: number

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
      dot.style.left = mouseX + 'px'
      dot.style.top = mouseY + 'px'
    }

    const animate = () => {
      cursorX += (mouseX - cursorX) * 0.12
      cursorY += (mouseY - cursorY) * 0.12
      cursor.style.left = cursorX + 'px'
      cursor.style.top = cursorY + 'px'
      raf = requestAnimationFrame(animate)
    }

    animate()
    document.addEventListener('mousemove', onMouseMove)

    // data-cursor="disable" → small dot style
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
    targets.forEach(el => {
      el.addEventListener('mouseenter', handleEnter)
      el.addEventListener('mouseleave', handleLeave)
    })

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('mousemove', onMouseMove)
      targets.forEach(el => {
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
