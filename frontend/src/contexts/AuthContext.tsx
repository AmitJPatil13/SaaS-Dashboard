import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import * as authService from '../services/authService'
import { User, LoginCredentials, SignupData } from '../types/auth'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  signup: (data: SignupData) => Promise<void>
  logout: () => void
  refreshToken: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  // Initialize auth state on mount
  useEffect(() => {
    initializeAuth()
  }, [])

  const initializeAuth = async () => {
    try {
      const token = authService.getStoredToken()
      if (!token) {
        setLoading(false)
        return
      }

      // Validate token and get user info
      const userData = await authService.getCurrentUser()
      setUser(userData)
    } catch (error) {
      console.error('Auth initialization error:', error)
      authService.removeStoredToken()
    } finally {
      setLoading(false)
    }
  }

  const login = async (credentials: LoginCredentials) => {
    try {
      setLoading(true)
      const response = await authService.login(credentials)
      
      authService.setStoredToken(response.access_token)
      setUser(response.user)
      
      toast.success(`Welcome back, ${response.user.username}!`)
      navigate('/dashboard')
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Login failed'
      toast.error(message)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const signup = async (data: SignupData) => {
    try {
      setLoading(true)
      const response = await authService.signup(data)
      
      authService.setStoredToken(response.access_token)
      setUser(response.user)
      
      toast.success(`Welcome to Contract Management, ${response.user.username}!`)
      navigate('/dashboard')
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Signup failed'
      toast.error(message)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    authService.removeStoredToken()
    setUser(null)
    toast.success('Logged out successfully')
    navigate('/login')
  }

  const refreshToken = async () => {
    try {
      const response = await authService.refreshToken()
      authService.setStoredToken(response.access_token)
      setUser(response.user)
    } catch (error) {
      console.error('Token refresh failed:', error)
      logout()
    }
  }

  const value: AuthContextType = {
    user,
    loading,
    login,
    signup,
    logout,
    refreshToken,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
