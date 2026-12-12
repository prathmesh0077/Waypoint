import { afterEach, expect, it, vi } from 'vitest'
import { api } from '../../src/lib/api'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it.each([
  ['/packages', undefined, '/api/packages'],
  ['/admin/login', { method: 'POST' }, '/api/auth/csrf'],
] as const)('ends a stalled request for %s with a retryable error', async (path, options, firstUrl) => {
  const deadline = new AbortController()
  vi.spyOn(AbortSignal, 'timeout').mockReturnValue(deadline.signal)
  const fetcher = vi.fn((_url: string, { signal }: RequestInit) => new Promise<Response>((_resolve, reject) => {
    signal?.addEventListener('abort', () => reject(signal.reason), { once: true })
  }))
  vi.stubGlobal('fetch', fetcher)

  const result = api(path, options)
  deadline.abort(new DOMException('Timed out', 'TimeoutError'))

  await expect(result).rejects.toMatchObject({ code: 'API_TIMEOUT', status: 504 })
  expect(fetcher).toHaveBeenCalledExactlyOnceWith(firstUrl, expect.objectContaining({ signal: deadline.signal }))
})
