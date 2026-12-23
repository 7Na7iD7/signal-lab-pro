import { createRoot } from 'react-dom/client'
import App from './app/App/App.jsx'
import './styles/app.css'

createRoot(document.getElementById('root')).render(<App />)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
