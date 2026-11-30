'use client'

import { motion, HTMLMotionProps } from 'framer-motion'
import { Download, Trash2, FileIcon } from 'lucide-react'
import { FileEntry } from '@/lib/api'
import { formatSize, formatRelativeTime, getFileIcon } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { MagneticButton } from '@/components/ui/MagneticButton'

interface FileCardProps {
  file: FileEntry
  onDownload: (file: FileEntry) => void
  onDelete: (id: string, name: string) => void
  index?: number
}

const fileTypeColors: Record<string, string> = {
  zip: 'accent-orange',
  pdf: 'red-500',
  doc: 'blue-500',
  docx: 'blue-500',
  xls: 'green-500',
  xlsx: 'green-500',
  ppt: 'orange-500',
  pptx: 'orange-500',
  txt: 'gray-500',
  md: 'gray-500',
  jpg: 'purple-500',
  jpeg: 'purple-500',
  png: 'purple-500',
  gif: 'purple-500',
  webp: 'purple-500',
  mp4: 'pink-500',
  mov: 'pink-500',
  mp3: 'emerald-500',
  wav: 'emerald-500',
}

function getTypeColor(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase()
  return fileTypeColors[ext || ''] || 'accent-blue'
}

export function FileCard({ file, onDownload, onDelete, index = 0 }: FileCardProps) {
  const typeColor = getTypeColor(file.name)
  const icon = getFileIcon(file.name)

  return (
    <motion.div
      className={cn(
        'bento-card group relative overflow-hidden',
        'flex flex-col'
      )}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, type: 'spring', stiffness: 100, damping: 20 }}
      whileHover={{ y: -6, transition: { type: 'spring', stiffness: 300, damping: 30 } }}
      style={{ willChange: 'transform, box-shadow' }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-transparent group-hover:from-accent-orange/5 group-hover:to-transparent transition-all duration-500" />
      
      <div className="relative flex items-start gap-4 mb-5">
        <motion.div
          className={cn(
            'w-14 h-14 rounded-2xl flex items-center justify-center text-3xl font-mono',
            `bg-${typeColor}/10 text-${typeColor} border border-${typeColor}/20`
          )}
          initial={{ scale: 0.8, rotate: -5 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: index * 0.08 + 0.1, type: 'spring', stiffness: 150, damping: 15 }}
        >
          {icon}
        </motion.div>
        <div className="flex-1 min-w-0">
          <h3 className="font-heading font-semibold text-heading-sm text-text truncate pr-2">
            {file.name}
          </h3>
          <p className="font-mono text-caption text-text-subtle mt-1">{file.filename}</p>
        </div>
      </div>

      <div className="flex items-center justify-between text-body-sm text-text-muted mb-5 font-mono">
        <span className="flex items-center gap-1.5">
          <Download className="w-3.5 h-3.5 opacity-50" />
          {formatSize(file.size)}
        </span>
        <span className="flex items-center gap-1.5">
          <FileIcon className="w-3.5 h-3.5 opacity-50" />
          {formatRelativeTime(file.uploadedAt)}
        </span>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-border-subtle">
        <MagneticButton
          variant="secondary"
          size="sm"
          fullWidth
          onClick={() => onDownload(file)}
          icon={<Download className="w-4 h-4" strokeWidth={2.5} />}
        >
          下載
        </MagneticButton>
        <MagneticButton
          variant="danger"
          size="sm"
          fullWidth
          onClick={() => onDelete(file.id, file.name)}
          icon={<Trash2 className="w-4 h-4" strokeWidth={2.5} />}
        >
          刪除
        </MagneticButton>
      </div>
    </motion.div>
  )
}