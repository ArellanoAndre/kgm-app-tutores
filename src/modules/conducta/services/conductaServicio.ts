import { solicitarApi } from '../../auth/authServicio'
import type { ReporteAlumno } from '../types'

export function obtenerReportesAlumno(
  alumnoId: number,
): Promise<ReporteAlumno[]> {
  return solicitarApi(
    `/tutores/me/alumnos/${encodeURIComponent(alumnoId)}/reportes`,
  )
}