export interface CalificacionKardex { periodo: string; valor: number }
export interface MateriaKardex { id: number; clave: string; nombre: string; promedio: number; calificaciones: CalificacionKardex[] }
export interface CicloKardex { id: number; nombre: string; fechaInicio: string; fechaFin: string; promedioGeneral: number; materias: MateriaKardex[] }
export interface Kardex { alumno: { id: number; nombre: string; matricula: string; grupo: string | null }; ciclos: CicloKardex[] }