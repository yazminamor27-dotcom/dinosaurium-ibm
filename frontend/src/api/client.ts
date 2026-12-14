const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export interface StatusResponse {
  status: string
  app: string
  version: string
  environment: string
  started_at: string
  uptime_seconds: number
}

export async function getStatus(): Promise<StatusResponse> {
  const res = await fetch(`${API_URL}/status`)
  if (!res.ok) throw new Error(`Error ${res.status}`)
  return res.json()
}
