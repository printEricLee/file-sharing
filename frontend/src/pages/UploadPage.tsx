'use client'

import { useCallback } from 'react'
import { motion } from 'framer-motion'
import { Upload, CheckCircle, ArrowUpRight } from 'lucide-react'
import { useFiles } from '@/hooks/useFiles'
import { UploadZone } from '@/components/ui/UploadZone'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { cn } from '@/lib/utils'

export function UploadPage() {
  const { uploadFile, loadFiles } = useFiles()

  const handleUpload = useCallback(async (file: File) => {
    await uploadFile(file)
    // Files will be reloaded via the hook
  }, [uploadFile])

  return (
    <div className="flex-1 flex flex-col items-center justify-start py-12 px-6 md:px-8">

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="w-full max-w-3xl mt-8"
      >
        <UploadZone onUpload={handleUpload} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-10 p-6 rounded-2xl glass border border-border/50"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent-blue/10 text-accent-blue flex items-center justify-center flex-shrink-0">
              <Upload className="w-6 h-6" strokeWidth={2.5} />
            </div>
            <div className="flex-1 space-y-3">
              <h3 className="font-heading font-semibold text-heading-sm text-text">上傳說明</h3>
              <ul className="font-body text-body-sm text-text-muted space-y-2">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-accent-green flex-shrink-0" strokeWidth={2.5} />
                  僅支援 <code className="font-mono bg-surface-elevated px-1.5 py-0.5 rounded text-accent-orange">.zip</code> 格式壓縮檔
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-accent-green flex-shrink-0" strokeWidth={2.5} />
                  單檔最大 <code className="font-mono bg-surface-elevated px-1.5 py-0.5 rounded text-accent-orange">100MB</code>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-accent-green flex-shrink-0" strokeWidth={2.5} />
                  檔案上傳後將自動顯示在檔案列表中
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-accent-green flex-shrink-0" strokeWidth={2.5} />
                  可隨時從列表下載或刪除檔案
                </li>
              </ul>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6 text-center"
        >
          <MagneticButton
            variant="secondary"
            size="md"
            onClick={() => window.location.href = '/'}
            icon={<ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />}
          >
            返回檔案列表
          </MagneticButton>
        </motion.div>
      </motion.div>
    </div>
  )
}