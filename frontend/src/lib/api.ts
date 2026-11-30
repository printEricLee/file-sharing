import axios, { AxiosError, AxiosInstance } from 'axios'

export interface FileEntry {
  id: string
  name: string
  filename: string
  size: number
  uploadedAt: string
}

export interface UploadResponse {
  success: boolean
  id: string
}

export interface ApiError {
  error: string
}

class ApiClient {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: '/api',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiError>) => {
        const message = error.response?.data?.error || error.message || '請求失敗'
        return Promise.reject(new Error(message))
      }
    )
  }

  async getFiles(): Promise<FileEntry[]> {
    const response = await this.client.get<FileEntry[]>('/folders')
    return response.data
  }

  async uploadFile(file: File, name: string): Promise<UploadResponse> {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('name', name)
    const response = await this.client.post<UploadResponse>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        // Progress handling can be added here
      },
    })
    return response.data
  }

  async downloadFile(id: string): Promise<Blob> {
    const response = await this.client.get(`/download/${id}`, {
      responseType: 'blob',
    })
    return response.data
  }

  async deleteFile(id: string): Promise<{ success: boolean }> {
    const response = await this.client.delete<{ success: boolean }>(`/folders/${id}`)
    return response.data
  }
}

export const api = new ApiClient()