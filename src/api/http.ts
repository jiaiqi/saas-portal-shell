import type { BxResponse } from '@/types/portal'

function getAuthHeaders() {
  const headers = new Headers({
    'Content-Type': 'application/json',
  })

  const ticket = window.sessionStorage.getItem('bx_auth_ticket')
  if (ticket) {
    headers.set('bx_auth_ticket', ticket)
    headers.set('bx-auth-ticket', ticket)
  }

  return headers
}

export async function postJson<TResponse, TPayload>(url: string, payload: TPayload): Promise<BxResponse<TResponse>> {
  const response = await fetch(url, {
    method: 'POST',
    headers: getAuthHeaders(),
    credentials: 'include',
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`)
  }

  return (await response.json()) as BxResponse<TResponse>
}
