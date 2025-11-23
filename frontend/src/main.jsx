import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HeroUIProvider } from '@heroui/react'
import { Toaster } from 'react-hot-toast'
import { GlobalProvider } from './contexts/GlobalProvider'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HeroUIProvider>
      <GlobalProvider>
        <App />
        <Toaster />
      </GlobalProvider>
    </HeroUIProvider>
  </StrictMode>,
)
