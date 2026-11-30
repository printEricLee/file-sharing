import { useState, useEffect, useCallback } from 'react'
import { api, type FileEntry } from '@/lib/api'
import { showToast, type ToastType } from '@/lib/toast'

export function useFiles() {
  const [files, setFiles] = useState<FileEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadFiles = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await api.getFiles()
      setFiles(data)
    } catch (err) {
      const message = err instanceof Error ? err.message : '載入失敗'
      setError(message)
      showToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadFiles()
  }, [loadFiles])

  const uploadFile = useCallback(async (file: File, name: string) => {
    try {
      showToast(`正在上傳「${name}」...`, 'info')
      const result = await api.uploadFile(file, name)
      showToast(`「${name}」上傳成功`, 'success')
      await loadFiles()
      return result
    } catch (err) {
      const message = err instanceof Error ? err.message : '上傳失敗'
      showToast(message, 'error')
      throw err
    }
  }, [loadFiles])

  const deleteFile = useCallback(async (id: string, name: string) => {
    try {
      await api.deleteFile(id)
      showToast(`「${name}」已刪除`, 'success')
      await loadFiles()
    } catch (err) {
      const message = err instanceof Error ? err.message : '刪除失敗'
      showToast(message, 'error')
      throw err
    }
  }, [loadFiles])

  const downloadFile = useCallback(async (file: FileEntry) => {
    try {
      showToast(`正在下載「${file.name}」...`, 'info')
      const blob = await api.downloadFile(file.id)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      showToast(`「${file.name}」下載完成`, 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : '下載失敗'
      showToast(message, 'error')
      throw err
    }
  }, [])

  return {
    files,
    loading,
    error,
    loadFiles,
    uploadFile,
    deleteFile,
    downloadFile,
  }
}