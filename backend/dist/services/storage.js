import { promises as fs } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';
import { config } from '../config.js';
const META_FILE = join(config.uploadDir, 'metadata.json');
export async function ensureUploadDir() {
    try {
        await fs.access(config.uploadDir);
    }
    catch {
        await fs.mkdir(config.uploadDir, { recursive: true });
    }
}
export async function readMetadata() {
    try {
        const data = await fs.readFile(META_FILE, 'utf-8');
        return JSON.parse(data);
    }
    catch {
        return [];
    }
}
export async function writeMetadata(data) {
    await fs.writeFile(META_FILE, JSON.stringify(data, null, 2), 'utf-8');
}
export function generateStoredFilename(originalName) {
    const id = randomUUID();
    const ext = originalName.substring(originalName.lastIndexOf('.')) || '.zip';
    return `${id}${ext}`;
}
export function extractIdFromFilename(filename) {
    return filename.substring(0, filename.lastIndexOf('.'));
}
export async function fileExists(filepath) {
    try {
        await fs.access(filepath);
        return true;
    }
    catch {
        return false;
    }
}
export async function deleteFile(filepath) {
    await fs.unlink(filepath);
}
export async function getFileStats(filepath) {
    return fs.stat(filepath);
}
export function createFileReadStream(filepath) {
    return require('fs').createReadStream(filepath);
}
//# sourceMappingURL=storage.js.map