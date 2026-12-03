export type EstadoCalificacion =
  | 'SIN_CALIFICAR'
  | 'APROBADO'
  | 'EN_RIESGO'

export interface OpcionPeriodo {
  numero: number
  nombre: string
}

export interface OpcionCicloCalificaciones {
  id: number
  nombre: string
  fechaInicio: string
  fechaFin: string
  estado: string
  inscripcionActiva: boolean
  grado: {
    id: number
    nombre: string
  }
  grupo: {
    id: number
    nombre: string
  }
  periodos: OpcionPeriodo[]
}

export interface OpcionesCalificaciones {
  alumno: {
    id: number
    nombre: string
  }
  ciclos: OpcionCicloCalificaciones[]
}

export interface MateriaCalificacion {
  id: number
  clave: string
  nombre: string
  calificacion: number | null
  promedio: number | null
  estado: EstadoCalificacion
  observaciones: string | null
  fechaRegistro: string | null
  periodoId: number | null
  periodoAbierto: boolean | null
}

export interface ConsultaCalificaciones {
  alumno: {
    id: number
    nombre: string
    matricula: string
  }
  grado: {
    id: number
    nombre: string
  }
  grupo: {
    id: number
    nombre: string
  }
  inscripcionActiva: boolean
  ciclo: {
    id: number
    nombre: string
    fechaInicio: string
    fechaFin: string
    estado: string
  }
  periodo: {
    numero: number
    nombre: string
  }
  materias: MateriaCalificacion[]
  resumen: {
    totalMaterias: number
    materiasCalificadas: number
    promedioGeneral: number | null
    estadoGeneral: EstadoCalificacion
  }
}
