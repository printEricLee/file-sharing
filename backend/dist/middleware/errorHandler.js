import { ZodError } from 'zod';
import multer from 'multer';
export class AppError extends Error {
    message;
    statusCode;
    code;
    constructor(message, statusCode = 500, code) {
        super(message);
        this.message = message;
        this.statusCode = statusCode;
        this.code = code;
        this.name = 'AppError';
        Error.captureStackTrace(this, this.constructor);
    }
}
export function errorHandler(err, req, res, _next) {
    console.error(`[ERROR] ${req.method} ${req.path}:`, err);
    if (err instanceof ZodError) {
        const messages = err.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
        res.status(400).json({ error: `驗證失敗: ${messages}`, code: 'VALIDATION_ERROR' });
        return;
    }
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            res.status(400).json({ error: '檔案過大', code: 'FILE_TOO_LARGE' });
            return;
        }
        res.status(400).json({ error: `上傳錯誤: ${err.message}`, code: 'UPLOAD_ERROR' });
        return;
    }
    if (err instanceof AppError) {
        res.status(err.statusCode).json({ error: err.message, code: err.code });
        return;
    }
    // Unknown error
    res.status(500).json({
        error: process.env.NODE_ENV === 'production' ? '伺服器內部錯誤' : err.message,
        code: 'INTERNAL_ERROR',
    });
}
export function notFoundHandler(req, res) {
    res.status(404).json({ error: `找不到路徑: ${req.method} ${req.path}`, code: 'NOT_FOUND' });
}
export function asyncHandler(fn) {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}
//# sourceMappingURL=errorHandler.js.map