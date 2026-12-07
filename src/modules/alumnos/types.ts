export type EstadoEstudiante = 'Activo' | 'Sin grupo activo'

export interface EstudianteVinculado {
  id: number
  nombre: string
  curp: string
  estado: EstadoEstudiante
  grado: string | null
  grupo: string | null
  ciclo: string | null
  docentesAsignados: string[]
  ultimaActualizacion: string | null
}

export interface TutorVinculado {
  nombre: string
  parentesco: string
  esPrincipal: boolean
}

export interface DetalleEstudianteVinculado extends EstudianteVinculado {
  matricula: string
  fechaNacimiento: string
  nacionalidad: string | null
  genero: string | null
  correo: string | null
  telefono: string | null
  direccion: string | null
  turno: string | null
  tutoresVinculados: TutorVinculado[]
}
