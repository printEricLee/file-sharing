'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { FolderOpen, Upload, Home, Settings, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLocation, useNavigate } from 'react-router-dom'

interface SidebarProps {
  collapsed?: boolean
  onToggle?: () => void
}

const navItems = [
  { path: '/', label: '檔案列表', icon: FolderOpen },
  { path: '/upload', label: '上傳檔案', icon: Upload },
] as const

export function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const x = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 400, damping: 35 })

  return (
    <motion.aside
      initial={{ x: collapsed ? -280 : 0 }}
      animate={{ x: collapsed ? -280 : 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={cn(
        'fixed left-0 top-0 z-40 h-screen bg-surface/95 backdrop-blur-2xl border-r border-border-subtle',
        'flex flex-col transition-all duration-500 spring',
        collapsed ? 'w-20' : 'w-72'
      )}
      style={{ boxShadow: '4px 0 40px rgba(0,0,0,0.08)' }}
    >
      <div className="flex h-16 items-center justify-between px-4 border-b border-border-subtle">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: collapsed ? 0 : 1, x: 0 }}
          transition={{ duration: 0.2, delay: collapsed ? 0 : 0.1 }}
          className={cn('flex items-center gap-3 overflow-hidden', collapsed && 'justify-center')}
        >
          <motion.div
            className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent-orange to-accent-blue flex items-center justify-center"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Home className="w-5 h-5 text-light" strokeWidth={2.5} />
          </motion.div>
          {!collapsed && (
            <span className="font-heading font-bold text-heading-sm text-text whitespace-nowrap">
              傳送門
            </span>
          )}
        </motion.div>

        {!collapsed && (
          <motion.button
            onClick={onToggle}
            className="p-2 rounded-xl text-text-muted hover:text-text hover:bg-surface-elevated transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="摺疊側邊欄"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={2.5} />
          </motion.button>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item, index) => {
          const isActive = location.pathname === item.path
          const Icon = item.icon

          return (
            <motion.button
              key={item.path}
              onClick={() => navigate(item.path)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-3 rounded-2xl',
                'transition-all duration-300 spring-out',
                'group relative overflow-hidden',
                isActive
                  ? 'bg-accent-orange/10 text-accent-orange'
                  : 'text-text-muted hover:text-text hover:bg-surface-elevated/50',
                collapsed && 'justify-center'
              )}
              whileHover={{ x: !collapsed ? 4 : 0 }}
              whileTap={{ scale: 0.98 }}
              style={{ x: springX }}
            >
              <motion.div
                className={cn(
                  'flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center',
                  'transition-all duration-300 spring',
                  isActive ? 'bg-accent-orange/20' : 'bg-transparent group-hover:bg-surface-elevated/50'
                )}
                whileHover={{ scale: 1.1, rotate: 3 }}
              >
                <Icon className={cn('w-5 h-5 stroke-[2.5]', isActive ? 'text-accent-orange' : 'text-text-muted group-hover:text-text')} />
              </motion.div>

              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: collapsed ? 0 : 1, x: 0 }}
                transition={{ duration: 0.15, delay: collapsed ? 0 : 0.05 }}
                className={cn(
                  'font-heading font-medium text-body-sm whitespace-nowrap overflow-hidden',
                  isActive ? 'text-accent-orange' : 'text-text-muted group-hover:text-text'
                )}
              >
                {item.label}
              </motion.span>

              {isActive && !collapsed && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: 3 }}
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-8 rounded-r-full bg-accent-orange"
                />
              )}

              {hoveredIndex === index && !collapsed && !isActive && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute right-3 w-5 h-5 rounded-lg bg-accent-orange/10 flex items-center justify-center"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-accent-orange" strokeWidth={2.5} />
                </motion.div>
              )}
            </motion.button>
          )
        })}
      </nav>

      <div className="p-4 border-t border-border-subtle">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: collapsed ? 0 : 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className={cn('flex items-center gap-3', collapsed && 'justify-center')}
        >
          <motion.div
            className="w-2 h-2 rounded-full bg-accent-green animate-pulse"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          {!collapsed && (
            <span className="font-body text-body-sm text-text-muted">系統運行中</span>
          )}
        </motion.div>
      </div>
    </motion.aside>
  )
}

import { useState } from 'react'