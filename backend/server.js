import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { randomUUID } from 'crypto';
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, createWriteStream } from 'fs';
import { join, basename, extname } from 'path';
import { pipeline } from 'stream/promises';
import { createGzip } from 'zlib';

const PORT = process.env.PORT || 3001;
const UPLOAD_DIR = process.env.UPLOAD_DIR || '/app/uploads';
const META_FILE = join(UPLOAD_DIR, 'metadata.json');

if (!existsSync(UPLOAD_DIR)) {
  mkdirSync(UPLOAD_DIR, { recursive: true });
}

if (!existsSync(META_FILE)) {
  writeFileSync(META_FILE, '[]', 'utf-8');
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const id = randomUUID();
    const ext = extname(file.originalname) || '.zip';
    cb(null, `${id}${ext}`);
  }
});

const upload = multer({ storage });

function readMeta() {
  try {
    return JSON.parse(readFileSync(META_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function writeMeta(data) {
  writeFileSync(META_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: '請選擇檔案' });
  }

  const meta = readMeta();
  const id = basename(req.file.filename, extname(req.file.filename));
  const entry = {
    id,
    name: req.body.name || req.file.originalname,
    filename: req.file.filename,
    size: req.file.size,
    uploadedAt: new Date().toISOString(),
  };
  meta.push(entry);
  writeMeta(meta);

  res.json({ success: true, id });
});

app.get('/api/folders', (req, res) => {
  const meta = readMeta();
  res.json(meta);
});

app.get('/api/download/:id', (req, res) => {
  const meta = readMeta();
  const entry = meta.find(m => m.id === req.params.id);
  if (!entry) {
    return res.status(404).json({ error: '檔案不存在' });
  }

  const filePath = join(UPLOAD_DIR, entry.filename);
  if (!existsSync(filePath)) {
    return res.status(404).json({ error: '檔案已被刪除' });
  }

  const stat = statSync(filePath);
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(entry.name)}`);
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Length', stat.size);
  createReadStream(filePath).pipe(res);
});

app.delete('/api/folders/:id', (req, res) => {
  let meta = readMeta();
  const entry = meta.find(m => m.id === req.params.id);
  if (!entry) {
    return res.status(404).json({ error: '檔案不存在' });
  }

  const filePath = join(UPLOAD_DIR, entry.filename);
  if (existsSync(filePath)) {
    rmSync(filePath);
  }

  meta = meta.filter(m => m.id !== req.params.id);
  writeMeta(meta);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Upload directory: ${UPLOAD_DIR}`);
});
