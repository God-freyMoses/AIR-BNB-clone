import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import authService from '../services/auth.service'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Check for stored auth token on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token')
      if (token) {
        try {
          const response = await authService.getCurrentUser()
          setUser(response.data.user)
        } catch (err) {
          console.error('Failed to restore session:', err)
          localStorage.removeItem('token')
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  // Login handler
  const login = useCallback(async (email, password) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await authService.login(email, password)
      setUser(response.data.user)
      return { success: true, data: response.data }
    } catch (err) {
      const errorMessage = err.message || 'Login failed. Please try again.'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }, [])

  // Register handler
  const register = useCallback(async (userData) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await authService.register(userData)
      setUser(response.data.user)
      return { success: true, data: response.data }
    } catch (err) {
      const errorMessage = err.message || 'Registration failed. Please try again.'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }, [])

  // Logout handler
  const logout = useCallback(() => {
    authService.logout()
    setUser(null)
    setError(null)
  }, [])

  // Update user profile
  const updateProfile = useCallback(async (profileData) => {
    try {
      // This would call a user service method
      // For now, just update local state
      setUser(prev => ({ ...prev, ...profileData }))
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }, [])

  // Clear error
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile,
    clearError,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext
