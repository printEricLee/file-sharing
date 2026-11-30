import { Router, Request, Response } from 'express'
import multer from 'multer'
import { z } from 'zod'
import { config } from '../config.js'
import { FileMetadata, UploadResponse } from '../types.js'
import * as storage from '../services/storage.js'
import { join } from 'path'
import { validateBody, validateParams, validateFileUpload } from '../middleware/validation.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'

const router = Router()

const upload = multer({
  storage: multer.diskStorage({
    destination: config.uploadDir,
    filename: (_req, file, cb) => {
      const storedName = storage.generateStoredFilename(file.originalname)
      cb(null, storedName)
    },
  }),
  limits: { fileSize: config.maxFileSize },
})

const uploadSchema = z.object({
  name: z.string().min(1).max(255).optional(),
})

const idParamSchema = z.object({
  id: z.string().uuid({ message: '無效的檔案 ID 格式' }),
})

router.post(
  '/upload',
  upload.single('file'),
  validateFileUpload,
  validateBody(uploadSchema),
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw new AppError('請選擇檔案', 400, 'NO_FILE')
    }

    const metadata = await storage.readMetadata()
    const id = storage.extractIdFromFilename(req.file.filename)
    const entry: FileMetadata = {
      id,
      name: req.body.name || req.file.originalname,
      filename: req.file.filename,
      size: req.file.size,
      uploadedAt: new Date().toISOString(),
    }

    metadata.push(entry)
    await storage.writeMetadata(metadata)

    const response: UploadResponse = { success: true, id }
    res.json(response)
  })
)

router.get(
  '/folders',
  asyncHandler(async (_req: Request, res: Response) => {
    const metadata = await storage.readMetadata()
    // Sort by upload date, newest first
    metadata.sort((a: FileMetadata, b: FileMetadata) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
    res.json(metadata)
  })
)

router.get(
  '/download/:id',
  validateParams(idParamSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const metadata = await storage.readMetadata()
    const entry = metadata.find((m: FileMetadata) => m.id === req.params.id)

    if (!entry) {
      throw new AppError('檔案不存在', 404, 'FILE_NOT_FOUND')
    }

    const filePath = join(config.uploadDir, entry.filename)
    const exists = await storage.fileExists(filePath)

    if (!exists) {
      throw new AppError('檔案已被刪除', 404, 'FILE_MISSING')
    }

    const stat = await storage.getFileStats(filePath)

    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(entry.name)}`)
    res.setHeader('Content-Type', 'application/zip')
    res.setHeader('Content-Length', stat.size)
    res.setHeader('Cache-Control', 'no-cache')

    const stream = storage.createFileReadStream(filePath)
    stream.pipe(res)

    stream.on('error', (err: Error) => {
      console.error('Download stream error:', err)
      if (!res.headersSent) {
        res.status(500).json({ error: '下載過程中發生錯誤' })
      }
    })
  })
)

router.delete(
  '/folders/:id',
  validateParams(idParamSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const metadata = await storage.readMetadata()
    const entryIndex = metadata.findIndex((m: FileMetadata) => m.id === req.params.id)

    if (entryIndex === -1) {
      throw new AppError('檔案不存在', 404, 'FILE_NOT_FOUND')
    }

    const entry = metadata[entryIndex]!
    const filePath = join(config.uploadDir, entry.filename)

    const exists = await storage.fileExists(filePath)
    if (exists) {
      await storage.deleteFile(filePath)
    }

    metadata.splice(entryIndex, 1)
    await storage.writeMetadata(metadata)

    res.json({ success: true })
  })
)

export default router