import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MdArrowOutward } from 'react-icons/md'
import { projects } from '../../data'
import './Work.css'

gsap.registerPlugin(ScrollTrigger)

const Work = () => {
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Stagger each row in on scroll
      gsap.from('.work-row', {
        y: 40,
        opacity: 0,
        stagger: 0.1,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.work-list',
          start: 'top 80%',
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <div className="work-section section-container" id="work" ref={sectionRef}>
      <h2 className="work-heading">
        Selected <span className="accent">Work</span>
      </h2>

      <div className="work-list">
        {projects.map((project) => (
          <div key={project.num} className="work-row">
            {/* Left: number */}
            <span className="work-row-num">{project.num}</span>

            {/* Center: info */}
            <div className="work-row-info">
              <div className="work-row-top">
                <h3 className="work-row-title">{project.title}</h3>
                <span className="work-row-tag">{project.category}</span>
              </div>
              <p className="work-row-desc">{project.description}</p>
              <div className="work-row-bottom">
                <span className="work-row-tools">{project.tools}</span>
              </div>
            </div>

            {/* Right: links */}
            <div className="work-row-links">
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="disable"
                  className="work-row-link"
                  title="GitHub"
                >
                  <span>GitHub</span>
                  <MdArrowOutward />
                </a>
              )}
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="disable"
                  className="work-row-link live"
                  title="Live"
                >
                  <span>Live</span>
                  <MdArrowOutward />
                </a>
              )}
            </div>

            {/* Hover preview strip */}
            <div className="work-row-preview">
              <div className="preview-bar">
                <span className="dot r" /><span className="dot y" /><span className="dot g" />
                <span className="preview-filename">{project.title.toLowerCase().replace(/ /g, '-')}.tsx</span>
              </div>
              <div className="preview-code">
                <div className="code-line"><span className="c-kw">const</span> <span className="c-fn">{project.title.replace(/ /g, '')}</span> = () =&gt; &#123;</div>
                <div className="code-line c-indent c-dim">// {project.tools}</div>
                <div className="code-line c-indent"><span className="c-kw">return</span> <span className="c-str">&lt;App /&gt;</span></div>
                <div className="code-line">&#125;</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Work
