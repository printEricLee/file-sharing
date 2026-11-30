'use client'

import { useRef, useEffect, useState, MouseEvent } from 'react'
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion'
import { cn } from '../../lib/utils'

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  fullWidth?: boolean
  loading?: boolean
}

export function MagneticButton({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  fullWidth = false,
  loading = false,
  className,
  disabled,
  onClick,
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 300, damping: 30 })
  const springY = useSpring(y, { stiffness: 300, damping: 30 })
  const scale = useSpring(useMotionValue(1), { stiffness: 300, damping: 30 })

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    x.set((e.clientX - centerX) * 0.3)
    y.set((e.clientY - centerY) * 0.3)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  const handleMouseDown = () => {
    scale.set(0.96)
  }

  const handleMouseUp = () => {
    scale.set(1)
  }

  const variantClasses = {
    primary: 'bg-accent-orange text-light shadow-[0_4px_16px_rgba(217,119,87,0.3)] hover:shadow-glow-orange active:shadow-[0_2px_8px_rgba(217,119,87,0.3)]',
    secondary: 'bg-surface text-text border border-border hover:bg-surface-elevated hover:border-border-subtle',
    ghost: 'bg-transparent text-text-muted hover:text-text hover:bg-surface-elevated/50',
    danger: 'bg-transparent text-accent-orange border border-accent-orange/30 hover:bg-accent-orange/10 hover:border-accent-orange',
  }

  const sizeClasses = {
    sm: 'px-4 py-2 text-body-sm gap-1.5',
    md: 'px-6 py-3 text-body-sm gap-2',
    lg: 'px-8 py-4 text-body gap-2.5',
  }

  const baseStyles = {
    x: springX,
    y: springY,
    scale,
  }

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onClick={onClick}
      disabled={disabled || loading}
      style={baseStyles}
      className={cn(
        'relative inline-flex items-center justify-center font-heading font-medium rounded-2xl',
        'transition-all duration-300 spring-out',
        'focus-visible:ring-2 focus-visible:ring-accent-orange focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? (
        <motion.span
          className="flex items-center gap-2"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
            <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
          </svg>
          <span>處理中...</span>
        </motion.span>
      ) : (
        <>
          {icon && iconPosition === 'left' && <span className="flex-shrink-0">{icon}</span>}
          <span className="relative z-10">{children}</span>
          {icon && iconPosition === 'right' && <span className="flex-shrink-0">{icon}</span>}
        </>
      )}
      <motion.div
        className="absolute inset-0 rounded-2xl bg-white/10 pointer-events-none"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: isHovered ? 1 : 0, opacity: isHovered ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      />
    </motion.button>
  )
}