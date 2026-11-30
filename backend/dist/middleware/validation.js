import { ZodError } from 'zod';
import { config } from '../config.js';
export function validateBody(schema) {
    return (req, res, next) => {
        try {
            req.body = schema.parse(req.body);
            next();
        }
        catch (error) {
            if (error instanceof ZodError) {
                const messages = error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
                res.status(400).json({ error: `驗證失敗: ${messages}` });
                return;
            }
            res.status(400).json({ error: '請求格式錯誤' });
        }
    };
}
export function validateQuery(schema) {
    return (req, res, next) => {
        try {
            const parsed = schema.parse(req.query);
            // Type assertion needed because Express Request.query is ParsedQs
            req.query = parsed;
            next();
        }
        catch (error) {
            if (error instanceof ZodError) {
                const messages = error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
                res.status(400).json({ error: `查詢參數驗證失敗: ${messages}` });
                return;
            }
            res.status(400).json({ error: '查詢參數格式錯誤' });
        }
    };
}
export function validateParams(schema) {
    return (req, res, next) => {
        try {
            const parsed = schema.parse(req.params);
            // Type assertion needed because Express Request.params is ParamsDictionary
            req.params = parsed;
            next();
        }
        catch (error) {
            if (error instanceof ZodError) {
                const messages = error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
                res.status(400).json({ error: `路徑參數驗證失敗: ${messages}` });
                return;
            }
            res.status(400).json({ error: '路徑參數格式錯誤' });
        }
    };
}
export function validateFileUpload(req, res, next) {
    if (!req.file) {
        res.status(400).json({ error: '請選擇檔案' });
        return;
    }
    const file = req.file;
    const ext = file.originalname.substring(file.originalname.lastIndexOf('.')).toLowerCase();
    if (!config.allowedExtensions.includes(ext)) {
        res.status(400).json({ error: `不支援的檔案類型。僅允許: ${config.allowedExtensions.join(', ')}` });
        return;
    }
    if (!config.allowedMimeTypes.includes(file.mimetype)) {
        res.status(400).json({ error: '檔案 MIME 類型不被允許' });
        return;
    }
    if (file.size > config.maxFileSize) {
        res.status(400).json({ error: `檔案過大。最大允許 ${formatBytes(config.maxFileSize)}` });
        return;
    }
    next();
}
function formatBytes(bytes) {
    if (bytes < 1024)
        return `${bytes} B`;
    if (bytes < 1024 * 1024)
        return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
//# sourceMappingURL=validation.js.map