// En GitHub Pages, VITE_API_URL viene de la variable de repo API_URL (vacía hasta publicar el backend)
const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export interface StatusResponse {
  status: string
  app: string
  version: string
  environment: string
  started_at: string
  uptime_seconds: number
}

export async function getStatus(): Promise<StatusResponse> {
  if (!API_URL) throw new Error('el backend aún no está publicado (falta API_URL)')
  const res = await fetch(`${API_URL}/status`)
  if (!res.ok) throw new Error(`Error ${res.status}`)
  return res.json()
}
