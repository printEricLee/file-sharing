import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Global error handlers
window.addEventListener('error', (e) => {
  console.error('Global error:', e.error || e.message, e.filename, e.lineno, e.colno)
})
window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled rejection:', e.reason)
})

// Error Boundary for catching render errors
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }
      return (
        <div style={{
          padding: '2rem',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
          color: '#d97757',
          background: '#faf9f5',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <h1>Something went wrong</h1>
          <pre style={{ textAlign: 'left', maxWidth: '600px', margin: '1rem auto', padding: '1rem', background: '#1c1c1b', color: '#faf9f5', borderRadius: '8px', overflow: 'auto' }}>
            {this.state.error?.message}
            {this.state.error?.stack && `\n\n${this.state.error.stack}`}
          </pre>
          <button onClick={() => window.location.reload()} style={{
            padding: '0.75rem 1.5rem',
            background: '#d97757',
            color: '#faf9f5',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '1rem'
          }}>
            Reload Page
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

console.log('🚀 Starting Portal app...')

try {
  const root = ReactDOM.createRoot(document.getElementById('root')!)
  console.log('✅ Root element found, rendering app...')
  
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>
  )
  console.log('✅ App rendered successfully')
} catch (e) {
  console.error('❌ Failed to render app:', e)
  // Show error in DOM
  const rootEl = document.getElementById('root')
  if (rootEl) {
    rootEl.innerHTML = `
      <div style="padding:2rem;color:#d97757;background:#faf9f5;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,sans-serif">
        <h1>Failed to start app</h1>
        <pre style="text-align:left;max-width:600px;margin:1rem auto;padding:1rem;background:#1c1c1b;color:#faf9f5;border-radius:8px;overflow:auto">${String(e)}</pre>
        <button onclick="window.location.reload()" style="padding:.75rem 1.5rem;background:#d97757;color:#faf9f5;border:none;border-radius:8px;cursor:pointer;font-size:1rem">Reload</button>
      </div>
    `
  }
}