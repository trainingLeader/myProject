import axios from 'axios'
import { auth } from './firebase'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add auth token to requests
api.interceptors.request.use(
  async (config) => {
    try {
      const user = auth.currentUser
      if (user) {
        try {
          const token = await user.getIdToken(true) // Force refresh if needed
          if (token) {
            config.headers.Authorization = `Bearer ${token}`
          } else {
            console.warn('No token available for request')
          }
        } catch (tokenError) {
          console.error('Error getting auth token:', tokenError)
          // Don't block the request, but log the error
        }
      } else {
        console.warn('No authenticated user for request:', config.url)
      }
    } catch (error) {
      console.error('Error in request interceptor:', error)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      console.error('Authentication error:', error.response.data)
    } else if (error.response?.status === 403) {
      // Forbidden
      console.error('Authorization error:', error.response.data)
    } else if (error.response?.status >= 500) {
      // Server error
      console.error('Server error:', error.response.data)
    }
    return Promise.reject(error)
  }
)

export default api

