import React from 'react'
import { createRoot } from 'react-dom/client'
import { StrictMode } from 'react'
import App from './App.tsx'
import { useThemeApplication } from '@/hooks/useThemeApplication'
import { CurrencyProvider } from '@/hooks/useCurrency'
import './index.css'

// Component to apply theme settings
const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  useThemeApplication();
  return <>{children}</>;
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CurrencyProvider>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </CurrencyProvider>
  </StrictMode>,
)
