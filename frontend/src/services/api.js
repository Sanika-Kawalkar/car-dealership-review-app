import axios from 'axios'

const apiHost = window.location.hostname === '127.0.0.1' ? '127.0.0.1' : 'localhost'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || `http://${apiHost}:8000/api`,
  withCredentials: true,
})

function getCookie(name) {
  const prefix = `${name}=`
  const cookie = document.cookie.split('; ').find((item) => item.startsWith(prefix))
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : ''
}

api.interceptors.request.use((config) => {
  const csrfToken = getCookie('csrftoken')
  if (csrfToken && !['get', 'head', 'options'].includes(config.method?.toLowerCase())) {
    config.headers.set('X-CSRFToken', csrfToken)
  }
  return config
})

export async function prepareCsrf() {
  await api.get('/auth/csrf/')
}

export function getErrorMessage(error) {
  const data = error.response?.data
  if (typeof data?.detail === 'string') return data.detail
  if (data && typeof data === 'object') {
    const firstError = Object.values(data).flat(Infinity)[0]
    if (typeof firstError === 'string') return firstError
  }
  return 'We could not reach the server. Check that the Django backend is running and try again.'
}

export default api
