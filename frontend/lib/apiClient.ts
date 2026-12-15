// One place for the backend URL and error handling, shared by every service client.

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

async function readError(res: Response): Promise<string> {
  let detail = `Request failed (${res.status})`
  try {
    const body = await res.json()
    if (typeof body.detail === 'string') {
      detail = body.detail
    } else if (Array.isArray(body.detail) && body.detail[0]?.msg) {
      detail = `The request was not valid: ${body.detail[0].msg}`
    }
  } catch {
    /* keep the default message */
  }
  return detail
}

/** fetch + friendly errors + JSON parsing. `path` starts with "/api/...". */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, init)
  } catch {
    throw new Error(`Cannot reach the server at ${API_BASE}. Is the backend running?`)
  }
  if (!res.ok) throw new Error(await readError(res))
  return res.json() as Promise<T>
}

export function postJson<T>(path: string, body: unknown): Promise<T> {
  return apiFetch<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}
