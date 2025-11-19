import axios from 'axios'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

if (!apiBaseUrl) {
  throw new Error('VITE_API_BASE_URL environment variable is required')
}

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'A apărut o eroare neașteptată.'
    return Promise.reject({
      ...error,
      message,
      status: error.response?.status,
      data: error.response?.data,
    })
  },
)

export default apiClient

