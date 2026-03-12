import { useEffect, PropsWithChildren } from 'react'
import { gsap } from 'gsap'
import { useLoading } from '../../context/LoadingContext'
import './Landing.css'

const Landing = ({ children }: PropsWithChildren) => {
  const { isLoaded } = useLoading()

  useEffect(() => {
    if (!isLoaded) return

    // Set initial state immediately (no flash of unstyled content)
    gsap.set(['.landing-hello', '.landing-name .split-line', '.landing-bottom'], {
      opacity: 0,
      y: 40,
    })

    const tl = gsap.timeline({ delay: 0.05 })

    tl.to('.landing-hello', {
      y: 0,
      opacity: 1,
      duration: 0.8,
      ease: 'power3.out',
    })
      .to(
        '.landing-name .split-line',
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.12,
          ease: 'power3.out',
        },
        '-=0.4',
      )
      .to(
        '.landing-bottom',
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
        },
        '-=0.5',
      )
  }, [isLoaded])

  return (
    <div className="landing-section" id="landing">
      <div className="landing-container">
        <div className="landing-intro">
          <p className="landing-hello">Hello! I'm</p>
          <h1 className="landing-name">
            <span className="split-line">RISHABH</span>
            <span className="split-line">MISHRA</span>
          </h1>
        </div>

        <div className="landing-bottom">
          <p className="role-label">A Creative</p>
          <div className="role-stacked">
            <span className="role-back">DEVELOPER</span>
            <span className="role-front">ANALYST</span>
          </div>
        </div>
      </div>

      {/* CharacterModel is rendered as children */}
      {children}
    </div>
  )
}

export default Landing
