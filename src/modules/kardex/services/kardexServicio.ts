import { solicitarApiConSesion, ErrorApi } from '../../auth/authServicio'
import type { Kardex } from '../types'

export async function obtenerKardex(alumnoId: number): Promise<Kardex> {
  return solicitarApiConSesion(`/alumnos/${encodeURIComponent(alumnoId)}/kardex`).then(async (response) => {
    if (!response.ok) {
      let mensaje = `Error HTTP ${response.status}`
      const body = await response.json().catch(() => null) as { message?: string } | null
      mensaje = body?.message ?? mensaje
      throw new ErrorApi(mensaje, response.status)
    }
    return response.json() as Promise<Kardex>
  })
}

export async function descargarBoleta(alumnoId: number): Promise<Blob> {
  const response = await solicitarApiConSesion(`/alumnos/${encodeURIComponent(alumnoId)}/kardex/boleta`)
  if (!response.ok) throw new ErrorApi(`Error HTTP ${response.status}`, response.status)
  return response.blob()
}