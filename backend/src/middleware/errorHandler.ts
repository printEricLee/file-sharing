import { Request, Response, NextFunction } from 'express'
import { ZodError } from 'zod'
import multer from 'multer'

export class AppError extends Error {
  constructor(
    public readonly message: string,
    public readonly statusCode: number = 500,
    public readonly code?: string
  ) {
    super(message)
    this.name = 'AppError'
    Error.captureStackTrace(this, this.constructor)
  }
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error(`[ERROR] ${req.method} ${req.path}:`, err)

  if (err instanceof ZodError) {
    const messages = err.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ')
    res.status(400).json({ error: `驗證失敗: ${messages}`, code: 'VALIDATION_ERROR' })
    return
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ error: '檔案過大', code: 'FILE_TOO_LARGE' })
      return
    }
    res.status(400).json({ error: `上傳錯誤: ${err.message}`, code: 'UPLOAD_ERROR' })
    return
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message, code: err.code })
    return
  }

  // Unknown error
  res.status(500).json({
    error: process.env.NODE_ENV === 'production' ? '伺服器內部錯誤' : err.message,
    code: 'INTERNAL_ERROR',
  })
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({ error: `找不到路徑: ${req.method} ${req.path}`, code: 'NOT_FOUND' })
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}