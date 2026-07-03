# 檔案分享系統 (File Sharing System)

使用 Docker 建置的檔案分享平台，支援 .zip 檔案上傳、下載與管理，並提供 React 網頁介面。

## 系統架構

```
使用者 → 瀏覽器 (:3000) → Nginx → Backend API (:3001) → 檔案系統
                          ↑                               ↑
                      Frontend (React)                 uploads/
```

| 服務 | 連接埠 | 技術 |
|---|---|---|
| Frontend | `:3000` | React 18 + Vite + Nginx |
| Backend | `:3001` | Node.js + Express + Multer |

## 快速開始

```bash
docker compose up -d --build
```

開啟瀏覽器前往 `http://localhost:3000`

## API 端點

| 方法 | 路徑 | 說明 |
|---|---|---|
| POST | `/api/upload` | 上傳 .zip 檔案 |
| GET | `/api/folders` | 列出所有檔案 |
| GET | `/api/download/:id` | 下載指定檔案 |
| DELETE | `/api/folders/:id` | 刪除指定檔案 |

## 專案結構

```
file-sharing/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       └── App.css
└── uploads/
```

## 相關指令

```bash
# 啟動
docker compose up -d

# 重新建置後啟動
docker compose up -d --build

# 檢視狀態
docker compose ps

# 查看日誌
docker compose logs -f

# 停止
docker compose down
```

---

*此專案由 opencode (deepseek v4 flash) 產生*
