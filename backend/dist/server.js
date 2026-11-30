import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import filesRouter from './routes/files.js';
import healthRouter from './routes/health.js';
import * as storage from './services/storage.js';
const app = express();
// Middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
// Request logging
app.use((req, _res, next) => {
    const start = Date.now();
    _res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.path} ${_res.statusCode} ${duration}ms`);
    });
    next();
});
// Ensure upload directory exists
storage.ensureUploadDir().catch(console.error);
// Routes
app.use('/api', healthRouter);
app.use('/api', filesRouter);
// 404 handler
app.use(notFoundHandler);
// Error handler
app.use(errorHandler);
// Start server
const server = app.listen(config.port, () => {
    console.log(`🚀 Server running on port ${config.port}`);
    console.log(`📁 Upload directory: ${config.uploadDir}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});
// Graceful shutdown
const shutdown = (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(() => {
        console.log('Server closed.');
        process.exit(0);
    });
    // Force close after 10 seconds
    setTimeout(() => {
        console.error('Forced shutdown after timeout');
        process.exit(1);
    }, 10000);
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
export default app;
//# sourceMappingURL=server.js.map