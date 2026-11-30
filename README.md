# 傳送門 (Portal) - 檔案分享平台

現代化、美觀的檔案分享系統，採用品牌設計系統與電影級動畫效果。

## ✨ 功能特色

- **🎨 品牌設計系統** - 自訂色彩 (Dark #141413, Light #faf9f5)、字體 (Poppins + Lora)、間距系統
- **🎬 電影級動畫** - Framer Motion 驅動，磁吸按鈕、交錯揭露、浮動效果
- **📱 完整響應式** - Mobile-first 設計，支援桌面/平板/手機
- **🌙 深淺色模式** - 系統偏好偵測 + 手動切換，持久化儲存
- **📦 ZIP 檔案上傳** - 拖曳上傳、進度顯示、檔案驗證
- **🔍 即時搜尋** - 檔案名稱模糊搜尋
- **🗂️ 雙檢視模式** - 網格/列表切換
- **🛡️ 類型安全** - 全端 TypeScript，Zod 驗證
- **🐳 Docker 部署** - 多階段建構、健康檢查、非 root 用戶

## 🏗️ 技術架構

```
使用者 → 瀏覽器 (:3000) → Nginx → Backend API (:3001) → 檔案系統
                      ↑                               ↑
                Frontend (React)                 uploads/
```

| 服務 | 連接埠 | 技術棧 |
|------|--------|--------|
| Frontend | `:3000` | React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion + Nginx |
| Backend | `:3001` | Node.js + Express + TypeScript + Multer + Zod + tsx |

## 🚀 快速開始

### 使用 Docker (推薦)

```bash
# 建置並啟動
docker compose up -d --build

# 檢視狀態
docker compose ps

# 查看日誌
docker compose logs -f

# 停止
docker compose down
```

開啟瀏覽器前往 `http://localhost:3000`

### 本地開發

**後端:**
```bash
cd backend
npm install
npm run dev        # 開發模式 (熱重載)
npm run build      # 建置 TypeScript
npm run start      # 生產模式
npm run typecheck  # 型別檢查
npm run lint       # ESLint 檢查
```

**前端:**
```bash
cd frontend
npm install
npm run dev        # Vite 開發伺服器
npm run build      # 生產建置
npm run preview    # 預覽建置結果
```

## 📁 專案結構

```
file-sharing/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── eslint.config.js
│   └── src/
│       ├── config.ts           # 環境配置
│       ├── types.ts            # 共用型別
│       ├── server.ts           # Express 入口
│       ├── services/
│       │   └── storage.ts      # 檔案儲存服務
│       ├── middleware/
│       │   ├── validation.ts   # Zod 驗證中介軟體
│       │   └── errorHandler.ts # 錯誤處理
│       └── routes/
│           ├── files.ts        # 檔案 CRUD API
│           └── health.ts       # 健康檢查
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    ├── tsconfig.json
    ├── tailwind.config.js
    ├── vite.config.ts
    ├── index.html
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── main.tsx            # 入口點
        ├── App.tsx             # 路由設定
        ├── index.css           # Tailwind + 設計系統
        ├── lib/
        │   ├── utils.ts        # 工具函數
        │   ├── api.ts          # API 客戶端
        │   └── toast.ts        # Toast 通知系統
        ├── hooks/
        │   ├── useFiles.ts     # 檔案狀態管理
        │   └── useScrollReveal.ts # 捲動揭露動畫
        ├── components/
        │   ├── ui/
        │   │   ├── MagneticButton.tsx # 磁吸按鈕
        │   │   ├── FileCard.tsx       # 檔案卡片
        │   │   ├── UploadZone.tsx     # 上傳區域
        │   │   ├── Sidebar.tsx        # 側邊欄導航
        │   │   └── Header.tsx         # 頁首
        │   └── layout/
        │       └── MainLayout.tsx     # 主版面
        └── pages/
            ├── BrowsePage.tsx  # 檔案瀏覽頁
            └── UploadPage.tsx  # 檔案上傳頁
```

## 🔌 API 端點

| 方法 | 路徑 | 說明 |
|------|------|------|
| GET | `/api/health` | 健康檢查 |
| POST | `/api/upload` | 上傳 .zip 檔案 (multipart/form-data) |
| GET | `/api/folders` | 列出所有檔案 (依上傳時間倒序) |
| GET | `/api/download/:id` | 下載指定檔案 |
| DELETE | `/api/folders/:id` | 刪除指定檔案 |

### 上傳請求範例

```bash
curl -X POST http://localhost:3001/api/upload \
  -F "file=@document.zip" \
  -F "name=我的文件"
```

### 回應格式

```json
// 成功
{ "success": true, "id": "uuid-v4" }

// 錯誤
{ "error": "錯誤訊息", "code": "ERROR_CODE" }
```

## 🎨 設計系統

### 色彩

```css
/* Brand Colors */
--brand-dark: #141413;      /* 主背景 (深色) */
--brand-light: #faf9f5;     /* 主背景 (淺色) */
--brand-mid: #b0aea5;       /* 中性 */
--brand-subtle: #e8e6dc;    /* 微妙邊框 */

/* Accent Colors */
--accent-orange: #d97757;   /* 主要動作、品牌色 */
--accent-blue: #6a9bcc;     /* 次要、資訊 */
--accent-green: #788c5d;    /* 成功、確認 */
```

### 字體

- **標題**: Poppins (400-700)
- **內文**: Lora (400-600, 斜體)
- **等寬**: JetBrains Mono (400-500)

### 間距系統

基於 4px 基礎單位的語義化間距：`space-1` 到 `space-32`

### 陰影

- `diffusion` - 柔和擴散陰影
- `diffusion-lg` - 大範圍擴散陰影
- `glow-{color}` - 發光效果

## 🎬 動畫系統

| 強度 | 技術 | 用途 |
|------|------|------|
| 1-2 | CSS Transition | 微互動、狀態切換 |
| 3-4 | Framer Motion | 進場/離場、交錯 |
| 5-6 | Framer Spring | 磁吸懸停、視差傾斜 |
| 7-8 | GSAP (未來) | 捲動敘事、釘選 |

### 關鍵動畫組件

- **MagneticButton** - 滑鼠追蹤磁吸效果
- **FileCard** - 進場交錯、懸停浮起
- **UploadZone** - 3D 傾斜回饋、進度環
- **Sidebar** - 摺疊/展開平滑過渡
- **Scroll Reveal** - IntersectionObserver 觸發

## 🔧 環境變數

### Backend

| 變數 | 預設值 | 說明 |
|------|--------|------|
| `PORT` | `3001` | 伺服器連接埠 |
| `UPLOAD_DIR` | `/app/uploads` | 上傳目錄 |
| `NODE_ENV` | `development` | 環境模式 |
| `CORS_ORIGIN` | `*` | CORS 允許來源 |

### Frontend

| 變數 | 說明 |
|------|------|
| `VITE_API_URL` | API 基礎 URL (建構時注入) |

## 📦 部署指南

### 生產環境建議

1. **反向代理** - Nginx/Traefik 處理 SSL 終結
2. **環境變數** - 使用 Docker secrets 或 .env 檔案
3. **檔案儲存** - 掛載持久化卷到 `/app/uploads`
4. **監控** - 啟用健康檢查端點 `/api/health`
5. **備份** - 定期備份 `uploads/metadata.json` 與檔案

### Docker Swarm / Kubernetes

```yaml
# 範例：Kubernetes Deployment 片段
volumes:
  - name: uploads
    persistentVolumeClaim:
      claimName: file-sharing-uploads
```

## 🧪 測試

```bash
# 後端型別檢查
cd backend && npm run typecheck

# 後端 Lint
cd backend && npm run lint

# 前端建置驗證
cd frontend && npm run build
```

## 🤝 貢獻指南

1. Fork 專案
2. 建立功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交變更 (`git commit -m 'Add amazing feature'`)
4. 推送分支 (`git push origin feature/amazing-feature`)
5. 開啟 Pull Request

## 📄 授權

MIT License - 詳見 [LICENSE](LICENSE)

---

*以 ❤️ 打造，採用現代 Web 技術棧*