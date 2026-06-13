import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './About.css'

gsap.registerPlugin(ScrollTrigger)

const About = () => {
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.about-me h3', {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about-section',
          start: 'top 75%',
        },
      })
      gsap.from('.about-me .para', {
        y: 40,
        opacity: 0,
        duration: 1,
        delay: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about-section',
          start: 'top 75%',
        },
      })
      gsap.from('.about-stack-line', {
        y: 20,
        opacity: 0,
        duration: 0.8,
        delay: 0.4,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about-section',
          start: 'top 75%',
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <div className="about-section section-container" id="about" ref={sectionRef}>
      <div className="about-me">
        <h3 className="title">About Me</h3>
        <p className="para">
          Hola, I'm Rishabh, a nerd for all things tech! I'm currently a Computer Science student doing my
          Major in Data Analytics. I'm not sure if I'm the best at what I do, but I can solve a problem. Actually any problem, I teach myself how to solve it,
          and isn't Engineering all about solving problems? My professor's trust my Assignments, My client's love my work, 
          and my friends ask for my help with their tech issues. 
          Now you're thinking, "Omg, he's such a goofball," and you're right, I am. 
          But I also have a knack for making things work, whether it's debugging code or fixing my friend's Wi-Fi.
        </p>
        <p className="about-stack-line">
          Based in <span className="accent">Mississauga, ON</span> · Open to internships & co-ops
        </p>
      </div>
    </div>
  )
}

export default About
