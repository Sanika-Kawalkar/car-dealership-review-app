import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'
import api, { getErrorMessage, prepareCsrf } from './services/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let active = true
    async function loadUser() {
      try {
        await prepareCsrf()
        const response = await api.get('/auth/me/')
        if (active) setUser(response.data.user)
      } catch (requestError) {
        if (active) {
          setUser(null)
          setAuthError(getErrorMessage(requestError))
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    loadUser()
    return () => { active = false }
  }, [])

  async function signIn(credentials) {
    await prepareCsrf()
    const response = await api.post('/auth/login/', credentials)
    setUser(response.data.user)
    setAuthError('')
  }

  async function signUp(details) {
    await prepareCsrf()
    const response = await api.post('/auth/register/', details)
    setUser(response.data.user)
    setAuthError('')
  }

  async function signOut() {
    await api.post('/auth/logout/')
    setUser(null)
    setAuthError('')
  }

  const value = useMemo(
    () => ({ user, loading, authError, signIn, signUp, signOut }),
    [user, loading, authError],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
