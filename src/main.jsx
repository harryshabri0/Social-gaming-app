import React from 'react' // <-- Tambahkan baris ini
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css' // File CSS utama tempat Tailwind v4 di-import

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)