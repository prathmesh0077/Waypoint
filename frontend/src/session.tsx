import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { api, ApiProblem } from './lib/api'
import type { Account } from './model'
import { ErrorNotice } from './shared'

const Session = createContext<{
  account?: Account; loading: boolean; error?: string; setAccount: (account?: Account) => void
}>({ loading: true, setAccount: () => undefined })

export function SessionProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>()
  useEffect(() => {
    const controller = new AbortController()
    api<Account>('/auth/me', { signal: controller.signal }).then(setAccount).catch((reason: Error) => {
      if (!controller.signal.aborted && !(reason instanceof ApiProblem && reason.status === 401)) setError(reason.message)
    }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [])
  return <Session.Provider value={{ account, loading, error, setAccount }}>{children}</Session.Provider>
}
export const useSession = () => useContext(Session)

export function Require({ role, children }: { role: Account['role']; children: ReactNode }) {
  const { account, loading, error } = useSession()
  const loc = useLocation()
  if (loading) return <p role="status">Checking your session…</p>
  if (error) return <ErrorNotice message={error} />
  if (!account) return <Navigate replace to="/login" state={{ next: loc.pathname + loc.search }} />
  if (account.role !== role) return <Navigate replace to={account.role === 'ADMIN' ? '/admin' : '/'} />
  return children
}
