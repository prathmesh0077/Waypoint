export class ApiProblem extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    detail: string,
  ) {
    super(detail)
  }
}

async function read<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const problem = await response.json().catch(() => null)
    throw new ApiProblem(
      response.status,
      problem?.code ?? 'REQUEST_FAILED',
      problem?.detail ?? 'The request could not be completed.',
    )
  }
  return response.status === 204 ? undefined as T : response.json()
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  const deadline = AbortSignal.timeout(15_000)
  const signal = options.signal ? AbortSignal.any([options.signal, deadline]) : deadline
  try {
    if (options.method && !['GET', 'HEAD'].includes(options.method)) {
      const csrf = await read<{ token: string }>(await fetch('/api/auth/csrf', {
        credentials: 'same-origin',
        cache: 'no-store',
        signal,
      }))
      headers.set('X-CSRF-TOKEN', csrf.token)
    }
    return await read<T>(await fetch('/api' + path, { ...options, credentials: 'same-origin', headers, signal }))
  } catch (error) {
    if (signal.aborted && signal.reason === deadline.reason && deadline.aborted) {
      throw new ApiProblem(504, 'API_TIMEOUT', 'Waypoint is taking too long to respond. Try again shortly.')
    }
    throw error
  }
}
