export interface FileMetadata {
    id: string;
    name: string;
    filename: string;
    size: number;
    uploadedAt: string;
}
export interface UploadResponse {
    success: boolean;
    id: string;
}
export interface ApiError {
    error: string;
}
export interface HealthCheckResponse {
    status: 'ok' | 'error';
    timestamp: string;
    uptime: number;
}
//# sourceMappingURL=types.d.ts.map