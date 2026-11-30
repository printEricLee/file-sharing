'use client'

import { useRef, useState, useCallback, DragEvent, ChangeEvent } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Upload, FileIcon, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MagneticButton } from '@/components/ui/MagneticButton'

interface UploadZoneProps {
  onUpload: (file: File) => Promise<void>
  accepting?: boolean
  maxSize?: number
  acceptedTypes?: string[]
}

export function UploadZone({
  onUpload,
  accepting = true,
  maxSize = 100 * 1024 * 1024,
  acceptedTypes = ['.zip'],
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotationX = useTransform(y, [-100, 0, 100], [10, 0, -10])
  const rotationY = useTransform(x, [-100, 0, 100], [-10, 0, 10])

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (accepting) setIsDragging(true)
  }, [accepting])

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const rect = containerRef.current?.getBoundingClientRect()
    if (rect && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)) {
      setIsDragging(false)
      x.set(0)
      y.set(0)
    }
  }, [])

  const handleDragMove = useCallback((e: DragEvent<HTMLDivElement>) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    x.set((e.clientX - centerX) * 0.15)
    y.set((e.clientY - centerY) * 0.15)
  }, [])

  const handleDrop = useCallback(async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    x.set(0)
    y.set(0)

    if (!accepting) return

    const file = e.dataTransfer.files[0]
    if (file) await handleFile(file)
  }, [accepting])

  const handleFileSelect = useCallback(async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) await handleFile(file)
    e.target.value = ''
  }, [])

  const handleFile = async (file: File) => {
    if (!acceptedTypes.some(type => file.name.endsWith(type.replace('.', '')) || file.type === type)) {
      setError(`不支援的檔案類型。請上傳 ${acceptedTypes.join(', ')} 檔案。`)
      return
    }

    if (file.size > maxSize) {
      setError(`檔案過大。最大允許 ${formatSize(maxSize)}。`)
      return
    }

    setError(null)
    setUploading(true)
    setProgress(0)
    setSuccess(false)

    try {
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + Math.random() * 15, 90))
      }, 200)

      await onUpload(file)
      
      clearInterval(progressInterval)
      setProgress(100)
      setSuccess(true)
      
      setTimeout(() => {
        setUploading(false)
        setProgress(0)
        setSuccess(false)
      }, 1500)
    } catch (err) {
      clearInterval(progressInterval)
      setUploading(false)
      setProgress(0)
      setError(err instanceof Error ? err.message : '上傳失敗')
    }
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  }

  const springX = useSpring(x, { stiffness: 300, damping: 30 })
  const springY = useSpring(y, { stiffness: 300, damping: 30 })
  const springRotationX = useSpring(rotationX, { stiffness: 300, damping: 30 })
  const springRotationY = useSpring(rotationY, { stiffness: 300, damping: 30 })

  const containerStyle = {
    x: springX,
    y: springY,
    rotateX: springRotationX,
    rotateY: springRotationY,
    transformPerspective: 1000,
  }

  return (
    <motion.div
      ref={containerRef}
      style={containerStyle}
      className={cn(
        'relative rounded-3xl overflow-hidden cursor-pointer transition-all duration-500 spring',
        'border-2 border-dashed',
        accepting
          ? 'border-border hover:border-accent-orange/50'
          : 'border-border-subtle opacity-50 cursor-not-allowed',
        isDragging && 'border-accent-orange bg-accent-orange/5 scale-[1.01] shadow-glow-orange',
        uploading && 'border-accent-blue bg-accent-blue/5',
        success && 'border-accent-green bg-accent-green/5'
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrag={handleDragMove}
      onDrop={handleDrop}
      onClick={() => !uploading && accepting && fileInputRef.current?.click()}
      whileTap={{ scale: 0.99 }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes.join(',')}
        hidden
        onChange={handleFileSelect}
        disabled={!accepting || uploading}
      />

      <div className="relative z-10 p-10 md:p-16 text-center">
        {uploading ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-6"
          >
            <div className="relative">
              <motion.div
                className="w-20 h-20 rounded-full border-4 border-border-subtle"
              />
              <motion.svg
                className="absolute inset-0 -rotate-90"
                viewBox="0 0 100 100"
                initial={{ rotate: -90 }}
                animate={{ rotate: 270 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                <motion.circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeDasharray="251.2"
                  strokeDashoffset="62.8"
                  strokeLinecap="round"
                  className="text-accent-blue"
                  style={{ filter: 'drop-shadow(0 0 8px rgb(106 155 204 / 0.5))' }}
                />
              </motion.svg>
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Loader2 className="w-8 h-8 text-accept-blue animate-spin" />
              </motion.div>
            </div>
            <div className="space-y-2">
              <p className="font-heading text-heading-md text-text">上傳中...</p>
              <p className="font-body text-body text-text-muted">請勿關閉或離開此頁面</p>
            </div>
            <motion.div
              className="w-full max-w-md h-2 bg-border-subtle rounded-full overflow-hidden"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: progress / 100 }}
              transition={{ type: 'spring', stiffness: 100, damping: 20 }}
              style={{ transformOrigin: 'left center' }}
            >
              <motion.div
                className="h-full bg-gradient-to-r from-accent-blue to-accent-green rounded-full"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                style={{ transformOrigin: 'left center' }}
              />
            </motion.div>
            <p className="font-mono text-caption text-text-subtle">{Math.round(progress)}%</p>
          </motion.div>
        ) : success ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 150, damping: 12 }}
            className="flex flex-col items-center gap-6"
          >
            <motion.div
              className="w-20 h-20 rounded-full bg-accent-green/10 flex items-center justify-center"
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <CheckCircle className="w-10 h-10 text-accent-green" strokeWidth={2.5} />
            </motion.div>
            <div className="space-y-1">
              <p className="font-heading text-heading-md text-text">上傳完成</p>
              <p className="font-body text-body text-text-muted">檔案已成功新增至列表</p>
            </div>
          </motion.div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col items-center gap-6"
          >
            <div className="w-20 h-20 rounded-full bg-accent-orange/10 flex items-center justify-center">
              <AlertCircle className="w-10 h-10 text-accent-orange" strokeWidth={2.5} />
            </div>
            <div className="space-y-1 text-center">
              <p className="font-heading text-heading-md text-text">上傳失敗</p>
              <p className="font-body text-body text-text-muted max-w-sm">{error}</p>
            </div>
            <MagneticButton
              variant="ghost"
              size="sm"
              onClick={() => setError(null)}
              icon={<Upload className="w-4 h-4" strokeWidth={2.5} />}
            >
              重試
            </MagneticButton>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-6"
          >
            <motion.div
              className="w-24 h-24 rounded-full bg-surface border border-border flex items-center justify-center"
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.05, transition: { duration: 0.3 } }}
            >
              <Upload className="w-12 h-12 text-text-muted" strokeWidth={1.5} />
            </motion.div>
            <div className="space-y-2 max-w-md">
              <p className="font-heading text-heading-lg text-text">拖曳 ZIP 檔案到此處</p>
              <p className="font-body text-body text-text-muted">或點擊選擇檔案</p>
              <p className="font-body text-caption text-text-subtle">支援 .zip 檔案，最大 {formatSize(maxSize)}</p>
            </div>
            <MagneticButton
              variant="primary"
              size="md"
              icon={<Upload className="w-5 h-5" strokeWidth={2.5} />}
            >
              選擇檔案
            </MagneticButton>
          </motion.div>
        )}
      </div>

      <motion.div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: isDragging ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-accent-orange/10 via-transparent to-accent-blue/10" />
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(217,119,87,0.1) 0%, transparent 70%)' }} />
      </motion.div>
    </motion.div>
  )
}