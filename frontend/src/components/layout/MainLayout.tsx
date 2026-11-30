'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/ui/Sidebar'
import { Header } from '@/components/ui/Header'
import { cn } from '@/lib/utils'
import { useState, useCallback, createContext, useContext, ReactNode } from 'react'

// Search context for sharing search state between layout and pages
interface SearchContextType {
  search: string
  setSearch: (value: string) => void
}

const SearchContext = createContext<SearchContextType | null>(null)

export function useSearch() {
  const context = useContext(SearchContext)
  if (!context) {
    throw new Error('useSearch must be used within a MainLayout')
  }
  return context
}

function MainLayoutInner() {
  const location = useLocation()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')

  const isUploadPage = location.pathname === '/upload'

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value)
  }, [])

  const searchContextValue = { search, setSearch: handleSearchChange }

  return (
    <SearchContext.Provider value={searchContextValue}>
      <div className="min-h-screen bg-background font-body">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        <motion.main
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className={cn(
            'min-h-screen transition-all duration-500 spring',
            sidebarCollapsed ? 'md:ml-20' : 'md:ml-72'
          )}
        >
          <Header
            title={isUploadPage ? '上傳新檔案' : '所有檔案'}
            subtitle={isUploadPage ? '拖曳或點擊選擇 .zip 檔案進行上傳' : '管理您上傳的所有檔案'}
            onMenuClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            showSearch={!isUploadPage}
            searchValue={search}
            onSearchChange={handleSearchChange}
          />

          <AnimatePresence mode="wait">
            <Outlet />
          </AnimatePresence>
        </motion.main>

        {mobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          >
            <Sidebar onToggle={() => setMobileSidebarOpen(false)} />
          </motion.div>
        )}
      </div>
    </SearchContext.Provider>
  )
}

export function MainLayout() {
  return <MainLayoutInner />
}