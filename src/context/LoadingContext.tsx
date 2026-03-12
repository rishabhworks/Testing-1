import { createContext, useContext, useState, ReactNode } from 'react'

interface LoadingContextType {
  isLoaded: boolean
  setIsLoaded: (val: boolean) => void
}

const LoadingContext = createContext<LoadingContextType | null>(null)

export const LoadingProvider = ({ children }: { children: ReactNode }) => {
  const [isLoaded, setIsLoaded] = useState(false)
  return (
    <LoadingContext.Provider value={{ isLoaded, setIsLoaded }}>
      {children}
    </LoadingContext.Provider>
  )
}

export const useLoading = () => {
  const ctx = useContext(LoadingContext)
  if (!ctx) throw new Error('useLoading must be used within LoadingProvider')
  return ctx
}
