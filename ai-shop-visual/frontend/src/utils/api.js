import axios from 'axios'

// 开发环境使用代理，生产环境使用绝对地址
const isDev = import.meta.env.DEV
const apiBase = isDev ? '/auth' : 'http://localhost:3000'

const api = axios.create({
  baseURL: isDev ? '' : 'http://localhost:3000',
  timeout: 120000
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  response => response.data,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      Toast('登录已过期')
      setTimeout(() => {
        window.location.hash = '#/login'
      }, 1000)
    }
    return Promise.reject(error.response?.data || error)
  }
)

function Toast(msg, icon = 'none') {
  const toast = document.createElement('div')
  toast.style.cssText = `position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.7);color:#fff;padding:12px 20px;border-radius:8px;z-index:9999;font-size:14px;`
  toast.textContent = msg
  document.body.appendChild(toast)
  setTimeout(() => toast.remove(), 1500)
}

export const authApi = {
  login(data) {
    return api.post('/auth/login', data)
  },
  register(data) {
    return api.post('/auth/register', data)
  }
}

export const userApi = {
  getInfo() {
    return api.get('/user/info')
  },
  getCredits() {
    return api.get('/user/credits')
  },
  recharge(data) {
    return api.post('/user/credits/recharge', data)
  }
}

export const generateApi = {
  upload(file) {
    const formData = new FormData()
    formData.append('image', file)
    return api.post('/generate/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  generate(file, params) {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('businessType', params.businessType)
    formData.append('brandName', params.brandName || '')
    formData.append('style', params.style || '')
    formData.append('color', params.color || '')
    formData.append('note', params.note || '')
    // 添加标注区域
    if (params.annotationRegion) {
      formData.append('annotationRegion', JSON.stringify(params.annotationRegion))
    }
    return api.post('/generate/generate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  getRecords(page = 1, pageSize = 10) {
    return api.get('/generate/records', { params: { page, pageSize } })
  }
}
