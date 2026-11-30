import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface Toast {
  id: string
  message: string
  type: ToastType
}

interface ToastContextType {
  toasts: Toast[]
  showToast: (message: string, type: ToastType, duration?: number) => void
  dismissToast: (id: string) => void
}

const ToastContext = createContext<ToastContextType | null>(null)

// Global toast store for non-React usage
let globalToasts: Toast[] = []
let globalShowToast: ((message: string, type: ToastType, duration?: number) => void) | null = null
let globalDismissToast: ((id: string) => void) | null = null

export function showToast(message: string, type: ToastType, duration = 4000) {
  if (globalShowToast) {
    globalShowToast(message, type, duration)
  } else {
    // Fallback: store for later
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    globalToasts = [...globalToasts, { id, message, type }]
    if (duration > 0) {
      setTimeout(() => {
        globalToasts = globalToasts.filter(t => t.id !== id)
      }, duration)
    }
  }
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>(globalToasts)

  // Sync global store on mount
  useEffect(() => {
    if (globalToasts.length > 0) {
      setToasts(globalToasts)
      globalToasts = []
    }
  }, [])

  const showToast = useCallback((message: string, type: ToastType, duration = 4000) => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    setToasts((prev) => [...prev, { id, message, type }])
    if (duration > 0) {
      setTimeout(() => dismissToast(id), duration)
    }
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Update global functions
  useEffect(() => {
    globalShowToast = showToast
    globalDismissToast = dismissToast
    return () => {
      globalShowToast = null
      globalDismissToast = null
    }
  }, [showToast, dismissToast])

  const contextValue = { toasts, showToast, dismissToast }

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

function ToastContainer({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
    warning: AlertCircle,
  }

  const colors = {
    success: 'bg-accent-green/10 border-accent-green/30 text-accent-green',
    error: 'bg-accent-orange/10 border-accent-orange/30 text-accent-orange',
    info: 'bg-accent-blue/10 border-accent-blue/30 text-accent-blue',
    warning: 'bg-amber-500/10 border-amber-500/30 text-amber-500',
  }

  return (
    <AnimatePresence>
      {toasts.map((toast) => {
        const Icon = icons[toast.type]
        return (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, x: 100, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 100, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={cn(
            'fixed bottom-6 right-6 z-50 max-w-sm glass-strong rounded-2xl p-4 shadow-diffusion-lg',
            'flex items-start gap-3',
            colors[toast.type]
          )}
          style={{ boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }}
        >
          <div className="flex-shrink-0 mt-0.5">
            <Icon className="w-5 h-5" strokeWidth={2.5} />
          </div>
          <p className="font-body text-body-sm leading-relaxed">{toast.message}</p>
          <button
            onClick={() => onDismiss(toast.id)}
            className="flex-shrink-0 text-text-subtle hover:text-text transition-colors p-1"
            aria-label="關閉"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </motion.div>
        )
      })}
    </AnimatePresence>
  )
}