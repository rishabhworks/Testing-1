import { useEffect, useState } from 'react'
import Marquee from 'react-fast-marquee'
import { useLoading } from '../../context/LoadingContext'
import './Loading.css'

const Loading = () => {
  const [percent, setPercent] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const { setIsLoaded } = useLoading()

  useEffect(() => {
    let current = 0
    let timeout: ReturnType<typeof setTimeout>

    const step = () => {
      const inc = current < 60
        ? Math.random() * 5 + 1
        : Math.random() * 2 + 0.3
      current = Math.min(current + inc, 100)
      setPercent(Math.floor(current))

      if (current < 100) {
        timeout = setTimeout(step, 30 + Math.random() * 60)
      } else {
        setTimeout(() => {
          setLeaving(true)
          setTimeout(() => setIsLoaded(true), 900)
        }, 500)
      }
    }

    timeout = setTimeout(step, 300)
    return () => clearTimeout(timeout)
  }, [setIsLoaded])

  return (
    <div className={`loading-screen${leaving ? ' leaving' : ''}`}>
      <header className="loading-header">
        <span className="loading-logo">rishabh.dev</span>
      </header>

      <div className="loading-marquee-wrap">
        <Marquee autoFill speed={55} gradient={false}>
          <span className="loading-marquee-text">
            A Creative Developer &nbsp;&nbsp;•&nbsp;&nbsp; A Creative Analyst &nbsp;&nbsp;•&nbsp;&nbsp;
          </span>
        </Marquee>
      </div>

      <div className={`loading-counter${percent >= 100 ? ' done' : ''}`}>
        Loading <span>{percent}%</span>
      </div>
    </div>
  )
}

export default Loading
