'use client'

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data as T
}

export const clientApi = {
  getOrders: (params?: Record<string, string>) => {
    const q = new URLSearchParams(params).toString()
    return api<{ orders: any[] }>(`/api/commerce/orders${q ? `?${q}` : ''}`)
  },
  getOrder: (id: string | number) => api<{ order: any }>(`/api/commerce/orders/${id}`),
  updateOrder: (id: string | number, body: { status: string }) =>
    api<{ order: any }>(`/api/commerce/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  getCustomers: () => api<{ customers: any[] }>('/api/commerce/customers'),
  getProducts: () => api<{ products: any[] }>('/api/commerce/products'),
  updateProduct: (id: string | number, body: { status?: string; price?: string }) =>
    api<{ product: any }>(`/api/commerce/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  getKpis: () => api<{ kpis: any }>('/api/commerce/kpis'),
  getPosts: () => api<{ posts: any[] }>('/api/wordpress'),
  createPost: (body: { title: string; content: string; status?: string }) =>
    api<{ post: any }>('/api/wordpress', { method: 'POST', body: JSON.stringify(body) }),
  updatePost: (id: number, body: { title?: string; content?: string; status?: string }) =>
    api<{ post: any }>('/api/wordpress', {
      method: 'PUT',
      body: JSON.stringify({ id, ...body }),
    }),
  deletePost: (id: number) =>
    api<{ ok: boolean }>('/api/wordpress', {
      method: 'DELETE',
      body: JSON.stringify({ id }),
    }),
  getHealth: () => api<Record<string, unknown>>('/api/health'),
  mistral: (action: string, payload: Record<string, unknown>) =>
    api<{ content: string }>('/api/mistral', {
      method: 'POST',
      body: JSON.stringify({ action, payload }),
    }),
}
