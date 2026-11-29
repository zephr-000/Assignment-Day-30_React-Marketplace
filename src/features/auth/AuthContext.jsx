import { createContext, useContext, useEffect, useState } from 'react'
import { sendData } from '../../services/storeApi.js'

const AuthContext = createContext(null)
const TOKEN_KEY = 'rupa-market:token'

function readToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken)
  const [sessionSaved, setSessionSaved] = useState(true)

  useEffect(() => {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token)
      else localStorage.removeItem(TOKEN_KEY)
      // oxlint-disable-next-line react/set-state-in-effect
      setSessionSaved(true)
    } catch {
      setSessionSaved(false)
    }
  }, [token])

  async function login(username, password) {
    const result = await sendData('/auth/login', { username, password })
    if (!result?.token || typeof result.token !== 'string') {
      throw new Error('Login gagal. Token tidak diterima dari server.')
    }

    setToken(result.token)
  }

  function logout() {
    setToken('')
  }

  return (
    <AuthContext.Provider value={{ token, login, logout, sessionSaved }}>
      {children}
    </AuthContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export const useAuth = () => {
  return useContext(AuthContext)
}
