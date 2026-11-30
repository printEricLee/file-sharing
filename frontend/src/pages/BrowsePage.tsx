'use client'

import { useState, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FolderOpen, Search, Upload, Grid, List } from 'lucide-react'
import { useFiles } from '@/hooks/useFiles'
import { FileCard } from '@/components/ui/FileCard'
import { cn, formatRelativeTime } from '@/lib/utils'
import { useStaggeredReveal } from '@/hooks/useScrollReveal'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { useSearch } from '@/components/layout/MainLayout'

export function BrowsePage() {
  const { files, loading, error, loadFiles, deleteFile, downloadFile } = useFiles()
  const { search } = useSearch()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const { ref: gridRef, visibleItems } = useStaggeredReveal(files.length, { threshold: 0.1 })

  const filteredFiles = useMemo(() => {
    return files.filter((file) =>
      file.name.toLowerCase().includes(search.toLowerCase())
    )
  }, [files, search])

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <motion.div
            className="w-16 h-16 rounded-2xl border-4 border-border-subtle"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <motion.svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeDasharray="251.2"
                strokeDashoffset="62.8"
                strokeLinecap="round"
                className="text-accent-orange"
              />
            </motion.svg>
          </motion.div>
          <p className="font-body text-body text-text-muted">載入檔案列表中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 p-6 md:p-8">
      <div className="mt-6 md:mt-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <MagneticButton
              variant={viewMode === 'grid' ? 'primary' : 'secondary'}
              size="sm"
              icon={<Grid className="w-4 h-4" strokeWidth={2.5} />}
              onClick={() => setViewMode('grid')}
              aria-label="網格檢視"
            />
            <MagneticButton
              variant={viewMode === 'list' ? 'primary' : 'secondary'}
              size="sm"
              icon={<List className="w-4 h-4" strokeWidth={2.5} />}
              onClick={() => setViewMode('list')}
              aria-label="列表檢視"
            />
          </div>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-2xl bg-accent-orange/10 border border-accent-orange/30 text-accent-orange flex items-center gap-3"
          >
            <Search className="w-5 h-5" strokeWidth={2.5} />
            <span className="font-body text-body-sm">{error}</span>
            <MagneticButton
              variant="ghost"
              size="sm"
              onClick={loadFiles}
              className="ml-auto"
            >
              重試
            </MagneticButton>
          </motion.div>
        )}

        {filteredFiles.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex-1 flex flex-col items-center justify-center py-20 px-6 text-center"
          >
            <motion.div
              className="w-24 h-24 rounded-3xl bg-surface border border-border flex items-center justify-center"
              animate={{ scale: [1, 1.02, 1], rotate: [0, 2, -2, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <FolderOpen className="w-12 h-12 text-text-muted" strokeWidth={1.5} />
            </motion.div>
            <div className="mt-8 space-y-3 max-w-sm">
              <h3 className="font-heading text-heading-lg text-text">
                {search ? '沒有符合的檔案' : '還沒有任何檔案'}
              </h3>
              <p className="font-body text-body text-text-muted">
                {search
                  ? '嘗試使用不同的關鍵字搜尋'
                  : '點擊右側選單的「上傳檔案」來新增您的第一個檔案'}
              </p>
              {!search && (
                <MagneticButton
                  variant="primary"
                  size="lg"
                  icon={<Upload className="w-5 h-5" strokeWidth={2.5} />}
                  onClick={() => window.location.href = '/upload'}
                >
                  上傳第一個檔案
                </MagneticButton>
              )}
            </div>
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            {viewMode === 'grid' ? (
              <motion.div
                key="grid"
                ref={gridRef}
                initial="hidden"
                animate="visible"
                exit="exit"
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
                  exit: { opacity: 0, transition: { staggerChildren: 0.03, staggerDirection: -1 } },
                }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
              >
                {filteredFiles.map((file, index) => (
                  <motion.div
                    key={file.id}
                    variants={{
                      hidden: { opacity: 0, y: 30, scale: 0.95 },
                      visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 100, damping: 20 } },
                      exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } },
                    }}
                  >
                    <FileCard
                      file={file}
                      onDownload={downloadFile}
                      onDelete={deleteFile}
                      index={index}
                    />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                {filteredFiles.map((file, index) => (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <FileListItem
                      file={file}
                      onDownload={downloadFile}
                      onDelete={deleteFile}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

function FileListItem({ file, onDownload, onDelete }: { file: any; onDownload: (file: any) => void; onDelete: (id: string, name: string) => void }) {
  return (
    <motion.div
      className="bento-card flex items-center gap-4 p-4 md:p-5"
      whileHover={{ x: 4 }}
      layout
    >
      <div className="w-12 h-12 rounded-xl bg-accent-orange/10 text-accent-orange flex items-center justify-center flex-shrink-0">
        <span className="text-2xl">📦</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-heading font-medium text-body text-text truncate">{file.name}</p>
        <p className="font-mono text-caption text-text-muted mt-0.5">{file.filename}</p>
      </div>
      <div className="flex items-center gap-4 text-body-sm text-text-muted font-mono hidden md:flex">
        <span>{formatSize(file.size)}</span>
        <span>{formatRelativeTime(file.uploadedAt)}</span>
      </div>
      <div className="flex items-center gap-2">
        <MagneticButton variant="secondary" size="sm" onClick={() => onDownload(file)} icon={<Download className="w-4 h-4" strokeWidth={2.5} />}>
          下載
        </MagneticButton>
        <MagneticButton variant="danger" size="sm" onClick={() => onDelete(file.id, file.name)} icon={<Trash2 className="w-4 h-4" strokeWidth={2.5} />}>
          刪除
        </MagneticButton>
      </div>
    </motion.div>
  )
}

import { Download, Trash2 } from 'lucide-react'
import { formatSize } from '@/lib/utils'