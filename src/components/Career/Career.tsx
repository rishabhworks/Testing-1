import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { experience } from '../../data'
import './Career.css'

gsap.registerPlugin(ScrollTrigger)

const Career = () => {
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.career-heading', {
        y: 50,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.career-section', start: 'top 75%' },
      })
      gsap.from('.career-info-box', {
        y: 40,
        opacity: 0,
        stagger: 0.15,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.career-info', start: 'top 80%' },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <div className="career-section section-container" ref={sectionRef}>
      <h2 className="career-heading">
        My career <span className="accent">&amp;</span>
        <br /> experience
      </h2>

      <div className="career-info">
        <div className="career-timeline">
          <div className="career-timeline-line" />
        </div>

        <div className="career-info-boxes">
          {experience.map((item) => (
            <div key={item.role} className="career-info-box">
              <div className="career-dot" />
              <div className="career-info-in">
                <div className="career-role">
                  <h4>{item.role}</h4>
                  <h5>
                    {item.company}
                    <span className="career-location"> · {item.location}</span>
                  </h5>
                  <span className="career-tag">{item.tag}</span>
                </div>
                <h3 className="career-year">{item.year}</h3>
              </div>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Career
