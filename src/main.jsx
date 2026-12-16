import { createRoot } from 'react-dom/client'
import App from './App.jsx'
// No StrictMode on purpose: the engine boots once and owns the canvas.
createRoot(document.getElementById('root')).render(<App />)
