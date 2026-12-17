import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

// Tangani error preload chunk Vite saat ada rilis baru agar tidak blank putih
window.addEventListener('vite:preloadError', () => {
  const key = 'nox_vite_preload_reload'
  if (!sessionStorage.getItem(key)) {
    sessionStorage.setItem(key, '1')
    window.location.reload()
  }
})

// Bersihkan flag recovery dan parameter cache-buster setelah aplikasi berhasil boot
try {
  sessionStorage.removeItem('nox_chunk_recover_v1')
  sessionStorage.removeItem('nox_vite_preload_reload')
  const url = new URL(window.location.href)
  if (url.searchParams.has('_cb')) {
    url.searchParams.delete('_cb')
    window.history.replaceState({}, '', url.pathname + url.search + url.hash)
  }
} catch {
  // ignore storage/URL errors
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
