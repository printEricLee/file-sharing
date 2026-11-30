export const config = {
    port: parseInt(process.env.PORT || '3001', 10),
    uploadDir: process.env.UPLOAD_DIR || '/app/uploads',
    maxFileSize: 100 * 1024 * 1024, // 100MB
    allowedMimeTypes: ['application/zip', 'application/x-zip-compressed'],
    allowedExtensions: ['.zip'],
};
//# sourceMappingURL=config.js.map