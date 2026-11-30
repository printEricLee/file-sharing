import { promises as fs } from 'fs'
import { join } from 'path'
import { randomUUID } from 'crypto'
import { config } from '../config.js'
import { FileMetadata } from '../types.js'

const META_FILE = join(config.uploadDir, 'metadata.json')

export async function ensureUploadDir(): Promise<void> {
  try {
    await fs.access(config.uploadDir)
  } catch {
    await fs.mkdir(config.uploadDir, { recursive: true })
  }
}

export async function readMetadata(): Promise<FileMetadata[]> {
  try {
    const data = await fs.readFile(META_FILE, 'utf-8')
    return JSON.parse(data) as FileMetadata[]
  } catch {
    return []
  }
}

export async function writeMetadata(data: FileMetadata[]): Promise<void> {
  await fs.writeFile(META_FILE, JSON.stringify(data, null, 2), 'utf-8')
}

export function generateStoredFilename(originalName: string): string {
  const id = randomUUID()
  const ext = originalName.substring(originalName.lastIndexOf('.')) || '.zip'
  return `${id}${ext}`
}

export function extractIdFromFilename(filename: string): string {
  return filename.substring(0, filename.lastIndexOf('.'))
}

export async function fileExists(filepath: string): Promise<boolean> {
  try {
    await fs.access(filepath)
    return true
  } catch {
    return false
  }
}

export async function deleteFile(filepath: string): Promise<void> {
  await fs.unlink(filepath)
}

export async function getFileStats(filepath: string) {
  return fs.stat(filepath)
}

export function createFileReadStream(filepath: string) {
  return require('fs').createReadStream(filepath)
}