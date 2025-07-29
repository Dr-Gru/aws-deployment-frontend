import React from 'react'
import { createRoot } from 'react-dom/client'
import { StrictMode } from 'react'
import App from './App.tsx'
import { useThemeApplication } from '@/hooks/useThemeApplication'
import './index.css'

// Component to apply theme settings
const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  useThemeApplication();
  return <>{children}</>;
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
