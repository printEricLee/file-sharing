import { useState, useEffect, useRef } from 'react'
import axios from 'axios'

const API = axios.create({ baseURL: '/api' })

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(1) + ' MB'
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('zh-TW')
}

export default function App() {
  const [page, setPage] = useState('browse')
  const [folders, setFolders] = useState([])
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState(null)
  const fileInput = useRef(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (page === 'browse') loadFolders()
  }, [page])

  async function loadFolders() {
    try {
      const res = await API.get('/folders')
      setFolders(res.data)
    } catch {
      showMsg('載入列表失敗', 'error')
    }
  }

  function showMsg(text, type = 'info') {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  async function handleUpload(file) {
    if (!file) return
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('name', file.name)
      await API.post('/upload', form)
      showMsg(`「${file.name}」上傳成功`, 'success')
      setPage('browse')
    } catch {
      showMsg('上傳失敗', 'error')
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('確認刪除此檔案？')) return
    try {
      await API.delete(`/folders/${id}`)
      showMsg('已刪除', 'success')
      loadFolders()
    } catch {
      showMsg('刪除失敗', 'error')
    }
  }

  function handleDrop(e) {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleUpload(file)
  }

  const filtered = folders.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-icon">&#8673;</span>
          <span>傳送門</span>
        </div>
        <nav>
          <button
            className={page === 'browse' ? 'active' : ''}
            onClick={() => setPage('browse')}
          >
            <span>&#9776;</span> 檔案列表
          </button>
          <button
            className={page === 'upload' ? 'active' : ''}
            onClick={() => setPage('upload')}
          >
            <span>&#43;</span> 上傳檔案
          </button>
        </nav>
        <div className="sidebar-footer">
          <span className="status-dot"></span>
          系統運行中
        </div>
      </aside>

      <div className="main-area">
        <header>
          <h1>{page === 'browse' ? '所有檔案' : '上傳新檔案'}</h1>
          {page === 'browse' && (
            <input
              className="search-box"
              type="text"
              placeholder="搜尋檔案..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          )}
        </header>

        {message && (
          <div className={`msg ${message.type}`}>{message.text}</div>
        )}

        <main>
          {page === 'browse' && (
            <section>
              {filtered.length === 0 ? (
                <div className="empty">
                  <div className="empty-icon">&#128193;</div>
                  <p>{folders.length === 0 ? '還沒有任何檔案，上傳一些吧' : '沒有符合的檔案'}</p>
                </div>
              ) : (
                <div className="file-grid">
                  {filtered.map(f => (
                    <div key={f.id} className="file-card">
                      <div className="card-top">
                        <div className="card-icon">&#128230;</div>
                        <div className="card-name" title={f.name}>{f.name}</div>
                      </div>
                      <div className="card-meta">
                        <span>{formatSize(f.size)}</span>
                        <span>{formatDate(f.uploadedAt)}</span>
                      </div>
                      <div className="card-actions">
                        <a className="btn" href={`/api/download/${f.id}`} download>
                          <span>&#8595;</span> 下載
                        </a>
                        <button className="btn danger" onClick={() => handleDelete(f.id)}>
                          <span>&#10005;</span> 刪除
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {page === 'upload' && (
            <section className="upload-section">
              <div
                className="dropzone"
                onDragOver={e => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInput.current?.click()}
              >
                {uploading ? (
                  <div className="upload-status">
                    <div className="spinner"></div>
                    <p>正在上傳...</p>
                    <p className="hint">請勿關閉此頁面</p>
                  </div>
                ) : (
                  <>
                    <div className="drop-icon">&#128228;</div>
                    <p className="drop-text">拖曳 .zip 檔案到此處</p>
                    <p className="drop-sub">或點擊此區域選擇檔案</p>
                    <span className="fake-btn">選擇檔案</span>
                  </>
                )}
                <input
                  ref={fileInput}
                  type="file"
                  accept=".zip"
                  hidden
                  onChange={e => {
                    if (e.target.files[0]) handleUpload(e.target.files[0])
                    e.target.value = ''
                  }}
                />
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}
