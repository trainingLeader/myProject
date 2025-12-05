import React, { createContext, useContext, useEffect, useState } from 'react'
import {
  User,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
} from 'firebase/auth'
import { auth } from '../config/firebase'
import api from '../config/api'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, fullName?: string, role?: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user)
      setLoading(false)
      
      if (user) {
        // Verify token with backend
        try {
          const token = await user.getIdToken()
          await api.post('/auth/verify', { token })
        } catch (error) {
          console.error('Error verifying token:', error)
        }
      }
    })

    return unsubscribe
  }, [])

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const register = async (email: string, password: string, fullName?: string, role: string = 'student') => {
    // Create user in Firebase
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    const user = userCredential.user
    
    // Register user in backend with role
    try {
      const token = await user.getIdToken()
      await api.post('/auth/register', {
        firebase_uid: user.uid,
        email: email,
        full_name: fullName || email.split('@')[0],
        role: role
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
    } catch (error: any) {
      console.error('Error registering user in backend:', error)
      // If backend registration fails, we still have Firebase user
      // The user will be created on first login via get_current_user
    }
  }

  const logout = async () => {
    await signOut(auth)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

