import { solicitarApi } from '../../auth/authServicio'
import type {
  ConsultaCalificaciones,
  OpcionesCalificaciones,
} from '../types'

export function obtenerOpcionesCalificaciones(
  alumnoId: number,
): Promise<OpcionesCalificaciones> {
  return solicitarApi(
    `/tutores/me/alumnos/${encodeURIComponent(alumnoId)}/calificaciones/opciones`,
  )
}

export function obtenerCalificaciones(
  alumnoId: number,
  filtros: { cicloId: number; numeroPeriodo: number },
): Promise<ConsultaCalificaciones> {
  const parametros = new URLSearchParams({
    cicloId: String(filtros.cicloId),
    numeroPeriodo: String(filtros.numeroPeriodo),
  })

  return solicitarApi(
    `/tutores/me/alumnos/${encodeURIComponent(alumnoId)}/calificaciones?${parametros}`,
  )
}
