import { createContext, useContext, useState, useEffect } from 'react'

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

  useEffect(() => {
    // Check for stored auth token
    const token = localStorage.getItem('token')
    if (token) {
      // Verify token and get user data
      verifyToken(token)
    } else {
      setLoading(false)
    }
  }, [])

  const verifyToken = async (token) => {
    try {
      // Replace with actual API call
      // const response = await api.get('/auth/verify', { headers: { Authorization: `Bearer ${token}` }})
      // setUser(response.data.user)
      setLoading(false)
    } catch (error) {
      console.error('Token verification failed:', error)
      localStorage.removeItem('token')
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    try {
      // Replace with actual API call
      // const response = await api.post('/auth/login', { email, password })
      // const { token, user } = response.data
      // localStorage.setItem('token', token)
      // setUser(user)
      return { success: true }
    } catch (error) {
      console.error('Login failed:', error)
      return { success: false, error: error.message }
    }
  }

  const register = async (userData) => {
    try {
      // Replace with actual API call
      // const response = await api.post('/auth/register', userData)
      // const { token, user } = response.data
      // localStorage.setItem('token', token)
      // setUser(user)
      return { success: true }
    } catch (error) {
      console.error('Registration failed:', error)
      return { success: false, error: error.message }
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext
