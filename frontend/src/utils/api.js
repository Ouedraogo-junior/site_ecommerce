import axios from 'axios'

const api = axios.create({
  baseURL: '/',
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// Injecte le bon Content-Type selon le payload
const multipartHeaders = { 'Content-Type': 'multipart/form-data' }
const jsonHeaders      = { 'Content-Type': 'application/json' }

export const productsAPI = {
  getAll:        (params = {}) => api.get('/api/products', { params }),
  getById:       (id)          => api.get(`/api/products/${id}`),
  getCategories: ()            => api.get('/api/products/categories'),

  create: (data) => api.post('/api/products', data, {
    headers: data instanceof FormData ? multipartHeaders : jsonHeaders,
  }),

  update: (id, data) => api.post(`/api/products/${id}?_method=PUT`, data, {
    headers: data instanceof FormData ? multipartHeaders : jsonHeaders,
  }),

  delete: (id) => api.delete(`/api/products/${id}`),
}

export const authAPI = {
  login: async (credentials) => {
    await api.get('/sanctum/csrf-cookie')
    return api.post('/api/login', credentials)
  },
  logout: () => api.post('/api/logout'),
  me:     () => api.get('/api/user'),
}

export const profileAPI = {
  get:    ()     => api.get('/api/profile'),
  update: (data) => api.put('/api/profile', data),
}

export default api