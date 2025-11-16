import { create } from 'zustand'

interface User {
  id: string
  email: string
  name?: string
  phone?: string
  isAdmin: boolean
}

interface AuthState {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, password: string, name?: string, phone?: string) => Promise<boolean>
  logout: () => void
  setUser: (user: User | null) => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: false,

  login: async (email: string, password: string) => {
    set({ isLoading: true })
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      if (response.ok) {
        const user = await response.json()
        set({ user, isLoading: false })
        localStorage.setItem('user', JSON.stringify(user))
        return true
      } else {
        set({ isLoading: false })
        return false
      }
    } catch (error) {
      console.error('Login error:', error)
      set({ isLoading: false })
      return false
    }
  },

  register: async (email: string, password: string, name?: string, phone?: string) => {
    set({ isLoading: true })
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name, phone }),
      })

      if (response.ok) {
        const user = await response.json()
        set({ user, isLoading: false })
        localStorage.setItem('user', JSON.stringify(user))
        return true
      } else {
        set({ isLoading: false })
        return false
      }
    } catch (error) {
      console.error('Register error:', error)
      set({ isLoading: false })
      return false
    }
  },

  logout: () => {
    set({ user: null })
    localStorage.removeItem('user')
  },

  setUser: (user: User | null) => {
    set({ user })
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      localStorage.removeItem('user')
    }
  },
}))

// Initialize user from localStorage on app load
if (typeof window !== 'undefined') {
  const storedUser = localStorage.getItem('user')
  if (storedUser) {
    try {
      const user = JSON.parse(storedUser)
      useAuthStore.setState({ user })
    } catch (error) {
      console.error('Error parsing stored user:', error)
      localStorage.removeItem('user')
    }
  }
}