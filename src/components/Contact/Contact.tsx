import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MdArrowOutward, MdCopyright } from 'react-icons/md'
import './Contact.css'

gsap.registerPlugin(ScrollTrigger)

const Contact = () => {
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.contact-heading', {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.contact-section', start: 'top 75%' },
      })
      gsap.from('.contact-box', {
        y: 30,
        opacity: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.contact-flex', start: 'top 80%' },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <div className="contact-section section-container" id="contact" ref={sectionRef}>
      <div className="contact-container">
        <h3 className="contact-label">Contact</h3>
        <h2 className="contact-heading">
          Let's work <span className="accent">together.</span>
        </h2>

        <div className="contact-flex">
          <div className="contact-box">
            <h4>Email</h4>
            <p>
              <a href="mailto:mishrris@sheridancollege.ca" data-cursor="disable">
                mishrris@sheridancollege.ca
              </a>
            </p>
            <h4>Phone</h4>
            <p>
              <a href="tel:+14378701709" data-cursor="disable">
                +1 437 870 1709
              </a>
            </p>
            <h4>Location</h4>
            <p>Mississauga, ON · Canada</p>
          </div>

          <div className="contact-box">
            <h4>Social</h4>
            <a
              href="https://github.com/rishabhworks"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              Github <MdArrowOutward />
            </a>
            <a
              href="https://www.linkedin.com/in/rishabh--mishra"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              LinkedIn <MdArrowOutward />
            </a>
          </div>

          <div className="contact-box contact-credit">
            <h2>
              Designed &amp; Developed <br /> by{' '}
              <span className="accent">Rishabh Mishra</span>
            </h2>
            <h5>
              <MdCopyright /> 2025
            </h5>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact
