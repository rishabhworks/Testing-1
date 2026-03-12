import { PropsWithChildren, useEffect, lazy, Suspense } from 'react'
import { useLoading } from '../../context/LoadingContext'
import Loading from '../Loading/Loading'
import Cursor from '../Cursor/Cursor'
import Navbar from '../Navbar/Navbar'
import SocialIcons from '../SocialIcons/SocialIcons'
import Landing from '../Landing/Landing'
import About from '../About/About'
import WhatIDo from '../WhatIDo/WhatIDo'
import Career from '../Career/Career'
import Work from '../Work/Work'
import Contact from '../Contact/Contact'
import './MainContainer.css'

const TechStack = lazy(() => import('../TechStack/TechStack'))

const MainContainer = ({ children }: PropsWithChildren) => {
  const { isLoaded } = useLoading()

  useEffect(() => {
    if (isLoaded) {
      document.body.style.overflow = 'auto'
    } else {
      document.body.style.overflow = 'hidden'
    }
  }, [isLoaded])

  return (
    <>
      {/* Loading screen — always rendered, fades out */}
      {!isLoaded && <Loading />}

      {/* Cursor */}
      <Cursor />

      {/* Main content */}
      <div className={`main-body${isLoaded ? ' main-active' : ''}`}>
        <Navbar />
        <SocialIcons />

        <main>
          {/* Landing with 3D Character as child */}
          <Landing>{children}</Landing>

          {/* About */}
          <About />

          {/* What I Do */}
          <WhatIDo />

          {/* Career */}
          <Career />

          {/* Work (horizontal scroll) */}
          <Work />

          {/* Tech Stack (Three.js physics) */}
          <Suspense fallback={<div className="techstack-fallback">Loading...</div>}>
            <TechStack />
          </Suspense>

          {/* Contact */}
          <Contact />
        </main>
      </div>
    </>
  )
}

export default MainContainer
