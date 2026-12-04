import { solicitarApi } from '../../auth/authServicio'
import type {
  DetalleEstudianteVinculado,
  EstudianteVinculado,
} from '../types'

export function listarEstudiantesVinculados(): Promise<EstudianteVinculado[]> {
  return solicitarApi('/tutores/me/alumnos')
}

export function obtenerEstudianteVinculado(
  alumnoId: number,
): Promise<DetalleEstudianteVinculado> {
  return solicitarApi(`/tutores/me/alumnos/${encodeURIComponent(alumnoId)}`)
}
