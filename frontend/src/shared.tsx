import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { api } from './lib/api'
import { Button, Icon } from './ui/material'
import { labels, type Status } from './model'

export function useResource<T>(path: string | null) {
  const [result, setResult] = useState<{ path: string; key: number; data?: T; error?: string }>()
  const [key, setKey] = useState(0)
  const refresh = useCallback(() => setKey((value) => value + 1), [])
  useEffect(() => {
    if (!path) return
    const request = new AbortController()
    api<T>(path, { signal: request.signal })
      .then((data) => setResult({ path, key, data }))
      .catch((reason: Error) => {
        if (!request.signal.aborted) setResult({ path, key, error: reason.message })
      })
    return () => request.abort()
  }, [path, key])
  const current = result && result.path === path && result.key === key ? result : undefined
  return { data: current?.data, error: current?.error, loading: Boolean(path && !current), refresh }
}

export function json(method: string, body: unknown) {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
}

export function Load({ resource, children }: {
  resource: { loading: boolean; error?: string; refresh: () => void }; children: ReactNode
}) {
  if (resource.loading) return <div className="loading" role="status">Loading…<md-linear-progress indeterminate /></div>
  if (resource.error) return <div className="notice error" role="alert">
    <Icon name="error" /><span>{resource.error}</span><Button onClick={resource.refresh}>Try again</Button>
  </div>
  return children
}

export function ErrorNotice({ message }: { message?: string }) {
  return message ? <p className="notice error" role="alert"><Icon name="error" />{message}</p> : null
}

export function PhotoImage({ src, alt, eager = false, className, sizes = '(max-width: 599px) 100vw, 40vw' }: {
  src?: string; alt?: string; eager?: boolean; className?: string; sizes?: string
}) {
  const responsive = src?.startsWith('/images/')
    ? `${src.replace('.webp', '-640.webp')} 640w, ${src} 1600w`
    : src?.startsWith('/media/') ? `${src}?w=480 480w, ${src}?w=960 960w, ${src}?w=1600 1600w` : undefined
  return src ? <img className={className} src={src} alt={alt ?? ''} srcSet={responsive} sizes={sizes}
    loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} />
    : <div className={`photo-empty ${className ?? ''}`} aria-label="Photo unavailable"><Icon name="landscape" size={40} /></div>
}

export function StatusLabel({ status }: { status: Status }) {
  const icons: Record<Status, string> = { PENDING_PAYMENT: 'schedule', CONFIRMED: 'check_circle', REJECTED: 'error', CANCELLED: 'cancel' }
  return <span className={`status ${status.toLowerCase()}`}><Icon name={icons[status]} /><span>{labels[status]}</span></span>
}
