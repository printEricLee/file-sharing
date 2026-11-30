'use client'

import { motion } from 'framer-motion'
import { Search, Sun, Moon, Menu } from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { MagneticButton } from '@/components/ui/MagneticButton'

interface HeaderProps {
  title: string
  subtitle?: string
  onMenuClick?: () => void
  showSearch?: boolean
  searchValue?: string
  onSearchChange?: (value: string) => void
}

export function Header({
  title,
  subtitle,
  onMenuClick,
  showSearch = false,
  searchValue = '',
  onSearchChange,
}: HeaderProps) {
  const [darkMode, setDarkMode] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('darkMode')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const initial = saved ? JSON.parse(saved) : prefersDark
    setDarkMode(initial)
    document.documentElement.classList.toggle('dark', initial)
  }, [])

  const toggleDarkMode = () => {
    const newValue = !darkMode
    setDarkMode(newValue)
    localStorage.setItem('darkMode', JSON.stringify(newValue))
    document.documentElement.classList.toggle('dark', newValue)
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="sticky top-0 z-30 bg-background/80 backdrop-blur-2xl border-b border-border-subtle"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20 gap-4">
          <div className="flex items-center gap-4 flex-1">
            {onMenuClick && (
              <MagneticButton
                variant="ghost"
                size="sm"
                icon={<Menu className="w-5 h-5" strokeWidth={2.5} />}
                onClick={onMenuClick}
                className="md:hidden"
                aria-label="開啟選單"
              />
            )}
            <div className="flex flex-col">
              <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="font-heading font-bold text-heading-lg md:text-heading-md text-text"
              >
                {title}
              </motion.h1>
              {subtitle && (
                <motion.p
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="font-body text-body-sm text-text-muted"
                >
                  {subtitle}
                </motion.p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {showSearch && (
              <motion.div
                initial={{ opacity: 0, x: 20, width: 0 }}
                animate={{ opacity: 1, x: 0, width: searchFocused ? 320 : 240 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="relative hidden sm:block"
              >
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-subtle pointer-events-none" strokeWidth={2} />
                <input
                  type="text"
                  placeholder="搜尋檔案..."
                  value={searchValue}
                  onChange={(e) => onSearchChange?.(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  className={cn(
                    'input-field pl-12 pr-4 bg-surface/50',
                    'focus:bg-surface focus:border-accent-orange',
                    searchFocused && 'w-[320px]'
                  )}
                  style={{ width: searchFocused ? '320px' : '240px', transition: 'width 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
              </motion.div>
            )}

            <MagneticButton
              variant="ghost"
              size="sm"
              icon={darkMode ? <Sun className="w-5 h-5" strokeWidth={2.5} /> : <Moon className="w-5 h-5" strokeWidth={2.5} />}
              onClick={toggleDarkMode}
              aria-label={darkMode ? '切換至淺色模式' : '切換至深色模式'}
              whileHover={{ rotate: 15 }}
            />
          </div>
        </div>
      </div>
    </motion.header>
  )
}