import { lazy, Suspense } from 'react'
import { LoadingProvider } from './context/LoadingContext'

const MainContainer = lazy(() => import('./components/MainContainer/MainContainer'))
const CharacterModel = lazy(() => import('./components/Character/CharacterModel'))

function App() {
  return (
    <LoadingProvider>
      <Suspense fallback={<div>Loading...</div>}>
        <MainContainer>
          <Suspense fallback={null}>
            <CharacterModel />
          </Suspense>
        </MainContainer>
      </Suspense>
    </LoadingProvider>
  )
}

export default App