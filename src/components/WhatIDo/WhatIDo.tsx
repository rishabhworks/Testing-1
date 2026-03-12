import { useEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { whatIDo } from '../../data'
import './WhatIDo.css'

const WhatIDo = () => {
  const containerRef = useRef<(HTMLDivElement | null)[]>([])

  const setRef = (el: HTMLDivElement | null, index: number) => {
    containerRef.current[index] = el
  }

  useEffect(() => {
    // Touch: toggle on click instead of hover
    if (ScrollTrigger.isTouch) {
      containerRef.current.forEach((container) => {
        if (container) {
          container.classList.remove('what-noTouch')
          container.addEventListener('click', () => handleClick(container))
        }
      })
    }

    return () => {
      containerRef.current.forEach((container) => {
        if (container) {
          container.removeEventListener('click', () => handleClick(container))
        }
      })
    }
  }, [])

  return (
    <div className="whatIDO section-container">
      <div className="what-box what-title-box">
        <h2 className="what-heading">
          W<span className="what-hat">HAT</span>
          <div>
            I<span className="what-do"> DO</span>
          </div>
        </h2>
      </div>

      <div className="what-box what-content-box">
        <div className="what-box-in">
          <div className="what-border2">
            <svg width="100%" height="100%">
              <line x1="0" y1="0" x2="0" y2="100%" stroke="white" strokeWidth="1.5" strokeDasharray="7,7" strokeOpacity="0.2" />
              <line x1="100%" y1="0" x2="100%" y2="100%" stroke="white" strokeWidth="1.5" strokeDasharray="7,7" strokeOpacity="0.2" />
            </svg>
          </div>

          {whatIDo.map((item, i) => (
            <div
              key={item.title}
              className={`what-content what-noTouch${i === whatIDo.length - 1 ? ' last' : ''}`}
              ref={(el) => setRef(el, i)}
            >
              <div className="what-border1">
                <svg height="100%" width="100%">
                  <line x1="0" y1="0" x2="100%" y2="0" stroke="white" strokeWidth="1.5" strokeDasharray="6,6" strokeOpacity="0.2" />
                  {i === whatIDo.length - 1 && (
                    <line x1="0" y1="100%" x2="100%" y2="100%" stroke="white" strokeWidth="1.5" strokeDasharray="6,6" strokeOpacity="0.2" />
                  )}
                </svg>
              </div>
              <div className="what-corner" />

              <div className="what-content-in">
                <h3>{item.title}</h3>
                <h4>{item.subtitle}</h4>
                <p>{item.description}</p>
                <h5>Skillset &amp; tools</h5>
                <div className="what-content-flex">
                  {item.tags.map((tag) => (
                    <div key={tag} className="what-tags">{tag}</div>
                  ))}
                </div>
                <div className="what-arrow">→</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default WhatIDo

function handleClick(container: HTMLDivElement) {
  container.classList.toggle('what-content-active')
  if (container.parentElement) {
    Array.from(container.parentElement.children).forEach((sibling) => {
      if (sibling !== container) {
        sibling.classList.remove('what-content-active')
        sibling.classList.toggle('what-sibling')
      }
    })
  }
}
