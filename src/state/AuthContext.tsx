import { createContext, useContext, useState } from 'react'
import api from '../api/client'

type Role = 'admin' | 'manager' | 'cashier'
type User = { email: string; role: Role }
type AuthContextType = {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  async function login(email: string, password: string) {
    const { data } = await api.post('/api/v1/auth/login', { email, password })

    // Detecta automáticamente cómo se llama el token que devuelve tu backend
    const token =
      data.Token ||
      data.token ||
      data.access_token ||
      data.jwt ||
      null

    const role: Role = (data.Role || data.role || 'cashier') as Role
    const emailResp = data.Email || data.email || email

    // Validación: evita guardar valores vacíos
    if (!token || token === 'undefined' || token === 'null') {
      console.error('⚠️ El backend no devolvió un token válido:', data)
      throw new Error('El backend no devolvió un token válido.')
    }

    // Guarda en localStorage
    localStorage.setItem('token', token)
    localStorage.setItem('email', emailResp)
    localStorage.setItem('role', role)

    setUser({ email: emailResp, role })
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('email')
    localStorage.removeItem('role')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
