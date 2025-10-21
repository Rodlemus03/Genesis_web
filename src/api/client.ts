import axios from 'axios'
const api = axios.create({ baseURL: 'http://localhost:5161' })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token')
  if (token && token !== 'undefined' && token !== 'null' && token.trim() !== '') {
    cfg.headers = cfg.headers ?? {}
    ;(cfg.headers as any).Authorization = `Bearer ${token}`
  }
  return cfg
})

export default api
