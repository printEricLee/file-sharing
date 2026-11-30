import { FileMetadata } from '../types.js';
export declare function ensureUploadDir(): Promise<void>;
export declare function readMetadata(): Promise<FileMetadata[]>;
export declare function writeMetadata(data: FileMetadata[]): Promise<void>;
export declare function generateStoredFilename(originalName: string): string;
export declare function extractIdFromFilename(filename: string): string;
export declare function fileExists(filepath: string): Promise<boolean>;
export declare function deleteFile(filepath: string): Promise<void>;
export declare function getFileStats(filepath: string): Promise<import("node:fs").Stats>;
export declare function createFileReadStream(filepath: string): any;
//# sourceMappingURL=storage.d.ts.map