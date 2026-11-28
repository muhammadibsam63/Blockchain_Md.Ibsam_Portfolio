import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api, { ApiError } from '../services/api'

const AdminContext = createContext(null)

/**
 * Server-side authentication.
 *
 * The session lives in an HttpOnly cookie issued by the API; this provider only
 * mirrors the authenticated admin returned by `GET /api/auth/session`. There is
 * no credential in the JavaScript bundle and no browser-side password check.
 */
export function AdminProvider({ children }) {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)
  const [pending, setPending] = useState(false)
  const [apiReachable, setApiReachable] = useState(true)

  const check = useCallback(async () => {
    try {
      const response = await api.session()
      setApiReachable(true)
      setSession(response?.data?.authenticated ? response.data.admin : null)
    } catch (error) {
      if (error instanceof ApiError && error.offline) setApiReachable(false)
      setSession(null)
    } finally {
      setChecking(false)
    }
  }, [])

  useEffect(() => {
    check()
  }, [check])

  const login = useCallback(async (email, password) => {
    setPending(true)
    try {
      const response = await api.login(email, password)
      setSession(response.data.admin)
      setApiReachable(true)
      return { ok: true }
    } catch (error) {
      if (error instanceof ApiError && error.offline) setApiReachable(false)
      return {
        ok: false,
        error:
          error.message ||
          'Sign-in failed. Check the email and password, then try again.',
        fields: error.fields || null,
      }
    } finally {
      setPending(false)
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      // Even if the request fails, drop the local view of the session.
    }
    setSession(null)
  }, [])

  const value = useMemo(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      checking,
      pending,
      apiReachable,
      login,
      logout,
      refreshSession: check,
    }),
    [session, checking, pending, apiReachable, login, logout, check],
  )

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}

export function useAdmin() {
  const context = useContext(AdminContext)
  if (!context) throw new Error('useAdmin must be used inside AdminProvider')
  return context
}

export default AdminContext
