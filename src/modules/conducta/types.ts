export interface ReporteAlumno {
  id: number
  tipo: string
  asunto: string
  descripcion: string
  estado: string
  fecha: string
  ultimaActualizacion: string
  cicloId: number
  ciclo: string
  docente: string | null
}