import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import HoverLinks from '../HoverLinks/HoverLinks'
import './Navbar.css'

gsap.registerPlugin(ScrollTrigger)

const Navbar = () => {
  useEffect(() => {
    const navbar = document.querySelector('.header') as HTMLElement | null

    const trigger = ScrollTrigger.create({
      start: 'top -80',
      onEnter: () => navbar?.classList.add('scrolled'),
      onLeaveBack: () => navbar?.classList.remove('scrolled'),
    })

    return () => trigger.kill()
  }, [])

  const scrollTo = (id: string) => {
    const el = document.querySelector(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <div className="header">
        <a href="/#" className="navbar-title" data-cursor="disable">
          rishabh.dev
        </a>

        <a
          href="mailto:mishrris@sheridancollege.ca"
          className="navbar-connect"
          data-cursor="disable"
        >
          mishrris@sheridancollege.ca
        </a>

        <ul>
          <li>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault()
                scrollTo('#about')
              }}
            >
              <HoverLinks text="ABOUT" />
            </a>
          </li>
          <li>
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault()
                scrollTo('#work')
              }}
            >
              <HoverLinks text="WORK" />
            </a>
          </li>
          <li>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                scrollTo('#contact')
              }}
            >
              <HoverLinks text="CONTACT" />
            </a>
          </li>
        </ul>
      </div>

      <div className="landing-circle1" />
      <div className="landing-circle2" />
      <div className="nav-fade" />
    </>
  )
}

export default Navbar