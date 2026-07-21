/**
 * Browser/client helper for JobFlow `/api/*` JSON endpoints.
 * Credentials cookies are included so Auth.js JWT sessions work.
 */

export type ApiClientResult<T> = { ok: true; data: T; message?: string } | { ok: false; error: string; status: number }

async function parseJson(response: Response) {
  try {
    return await response.json()
  } catch {
    return null
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<ApiClientResult<T>> {
  const response = await fetch(path, {
    ...init,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })

  const body = await parseJson(response)
  if (!response.ok) {
    return {
      ok: false,
      error:
        (body && typeof body === 'object' && 'error' in body && String(body.error)) ||
        `Request failed (${response.status})`,
      status: response.status,
    }
  }

  if (!body || typeof body !== 'object' || !('ok' in body) || body.ok !== true) {
    return { ok: false, error: 'Unexpected API response.', status: response.status }
  }

  return {
    ok: true,
    data: (body as { data: T }).data,
    message: (body as { message?: string }).message,
  }
}

export const jobFlowApi = {
  me: () => apiFetch<{ id: string; email: string; name: string | null }>('/api/me'),
  dashboard: () => apiFetch('/api/dashboard'),
  pipeline: () => apiFetch('/api/pipeline'),
  search: (q: string) => apiFetch(`/api/search?q=${encodeURIComponent(q)}`),
  applications: {
    list: (query?: string) => apiFetch(`/api/applications${query ? `?${query}` : ''}`),
    get: (id: string) => apiFetch(`/api/applications/${id}`),
    create: (body: unknown) => apiFetch('/api/applications', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: unknown) =>
      apiFetch(`/api/applications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    remove: (id: string) => apiFetch(`/api/applications/${id}`, { method: 'DELETE' }),
    moveStage: (id: string, toStageId: string, note?: string) =>
      apiFetch(`/api/applications/${id}/stage`, {
        method: 'PATCH',
        body: JSON.stringify({ toStageId, note }),
      }),
  },
  companies: {
    list: (query?: string) => apiFetch(`/api/companies${query ? `?${query}` : ''}`),
    get: (id: string) => apiFetch(`/api/companies/${id}`),
    create: (body: unknown) => apiFetch('/api/companies', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: unknown) =>
      apiFetch(`/api/companies/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    remove: (id: string) => apiFetch(`/api/companies/${id}`, { method: 'DELETE' }),
  },
  contacts: {
    list: (query?: string) => apiFetch(`/api/contacts${query ? `?${query}` : ''}`),
    get: (id: string) => apiFetch(`/api/contacts/${id}`),
    create: (body: unknown) => apiFetch('/api/contacts', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: unknown) =>
      apiFetch(`/api/contacts/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    remove: (id: string) => apiFetch(`/api/contacts/${id}`, { method: 'DELETE' }),
  },
  tasks: {
    list: (query?: string) => apiFetch(`/api/tasks${query ? `?${query}` : ''}`),
    get: (id: string) => apiFetch(`/api/tasks/${id}`),
    create: (body: unknown) => apiFetch('/api/tasks', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: unknown) =>
      apiFetch(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    remove: (id: string) => apiFetch(`/api/tasks/${id}`, { method: 'DELETE' }),
    complete: (id: string) => apiFetch(`/api/tasks/${id}/complete`, { method: 'PATCH' }),
  },
  interviews: {
    list: () => apiFetch('/api/interviews'),
    get: (id: string) => apiFetch(`/api/interviews/${id}`),
    create: (body: unknown) => apiFetch('/api/interviews', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: unknown) =>
      apiFetch(`/api/interviews/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    remove: (id: string) => apiFetch(`/api/interviews/${id}`, { method: 'DELETE' }),
  },
  settings: {
    get: () => apiFetch('/api/settings'),
    update: (body: unknown) => apiFetch('/api/settings', { method: 'PATCH', body: JSON.stringify(body) }),
  },
  meta: {
    stages: () => apiFetch('/api/meta/stages'),
    sources: () => apiFetch('/api/meta/sources'),
  },
}
