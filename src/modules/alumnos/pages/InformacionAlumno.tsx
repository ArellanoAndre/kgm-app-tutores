import { useEffect, useState } from 'react'
import { ErrorApi } from '../../auth/authServicio'
import { obtenerEstudianteVinculado } from '../services/alumnosVinculadosServicio'
import type {
  DetalleEstudianteVinculado,
  EstudianteVinculado,
} from '../types'
import '../styles/informacion-alumno.css'

interface Campo {
  etiqueta: string
  valor: string
}

interface InformacionAlumnoProps {
  alumnoId: number
  onVolver: () => void
  onSesionExpirada: () => void
  onVerKardex: () => void
}

function TarjetaDatos({
  titulo,
  campos,
}: {
  titulo: string
  campos: Campo[]
}) {
  return (
    <section className="ia-card">
      <h2>{titulo}</h2>
      <dl className="ia-fields">
        {campos.map((campo) => (
          <div className="ia-field" key={campo.etiqueta}>
            <dt>{campo.etiqueta}</dt>
            <dd>{campo.valor}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((parte) => parte[0])
    .join('')
    .toLocaleUpperCase()
}

function mostrarFecha(fecha: string): string {
  const valor = new Date(fecha)
  return Number.isNaN(valor.getTime())
    ? 'No registrada'
    : new Intl.DateTimeFormat('es-MX').format(valor)
}

function crearCampos(alumno: DetalleEstudianteVinculado) {
  const datosPersonales: Campo[] = [
    { etiqueta: 'Nombre completo', valor: alumno.nombre },
    { etiqueta: 'CURP', valor: alumno.curp },
    { etiqueta: 'Matrícula', valor: alumno.matricula },
    { etiqueta: 'Fecha de nacimiento', valor: mostrarFecha(alumno.fechaNacimiento) },
    { etiqueta: 'Sexo', valor: alumno.genero ?? 'No registrado' },
    { etiqueta: 'Nacionalidad', valor: alumno.nacionalidad ?? 'No registrada' },
  ]

  const datosEscolares: Campo[] = [
    { etiqueta: 'Estado', valor: alumno.estado },
    { etiqueta: 'Grado', valor: alumno.grado ?? 'Sin inscripción activa' },
    { etiqueta: 'Grupo', valor: alumno.grupo ?? 'No asignado' },
    { etiqueta: 'Ciclo escolar', valor: alumno.ciclo ?? 'No asignado' },
    {
      etiqueta: 'Docentes asignados',
      valor:
        alumno.docentesAsignados.length > 0
          ? alumno.docentesAsignados.join(', ')
          : 'Sin asignaciones activas',
    },
    { etiqueta: 'Turno', valor: alumno.turno ?? 'No asignado' },
  ]

  const datosContacto: Campo[] = [
    { etiqueta: 'Correo', valor: alumno.correo ?? 'No registrado' },
    { etiqueta: 'Teléfono', valor: alumno.telefono ?? 'No registrado' },
    { etiqueta: 'Domicilio', valor: alumno.direccion ?? 'No registrado' },
  ]

  const tutoresVinculados: Campo[] =
    alumno.tutoresVinculados.length > 0
      ? alumno.tutoresVinculados.map((tutor, indice) => ({
          etiqueta: tutor.parentesco || `Tutor ${indice + 1}`,
          valor: `${tutor.nombre}${tutor.esPrincipal ? ' · Contacto principal' : ''}`,
        }))
      : [{ etiqueta: 'Vinculación', valor: 'Sin otros tutores registrados' }]

  return { datosPersonales, datosEscolares, datosContacto, tutoresVinculados }
}

function VistaCarga() {
  return (
    <p className="ia-feedback" role="status">
      Cargando información del estudiante…
    </p>
  )
}

export default function InformacionAlumno({
  alumnoId,
  onVolver,
  onSesionExpirada,
  onVerKardex,
}: InformacionAlumnoProps) {
  const [alumno, setAlumno] = useState<DetalleEstudianteVinculado | null>(null)
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')
  const [intentoCarga, setIntentoCarga] = useState(0)

  useEffect(() => {
    let vigente = true
    obtenerEstudianteVinculado(alumnoId)
      .then((resultado) => {
        if (vigente) setAlumno(resultado)
      })
      .catch((error: unknown) => {
        if (!vigente) return
        if (error instanceof ErrorApi && error.status === 401) {
          onSesionExpirada()
        }
        setErrorCarga(
          error instanceof Error
            ? error.message
            : 'No fue posible obtener la información del estudiante.',
        )
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })

    return () => {
      vigente = false
    }
  }, [alumnoId, intentoCarga, onSesionExpirada])

  function reintentarCarga() {
    setCargando(true)
    setErrorCarga('')
    setIntentoCarga((valor) => valor + 1)
  }

  if (cargando) return <VistaCarga />

  if (errorCarga || !alumno) {
    return (
      <section className="ia-feedback ia-feedback--error" role="alert">
        <p>{errorCarga || 'No se encontró la información del estudiante.'}</p>
        <div>
          <button
            className="ia-button secondary"
            onClick={onVolver}
            type="button"
          >
            Volver a Mis hijos
          </button>
          <button
            className="ia-button primary"
            onClick={reintentarCarga}
            type="button"
          >
            Reintentar
          </button>
        </div>
      </section>
    )
  }

  const campos = crearCampos(alumno)
  const estudiante: EstudianteVinculado = alumno

  return (
    <div className="informacion-alumno">
      <div className="ia-heading">
        <div>
          <h1>Información del estudiante</h1>
          <p>Datos personales, escolares y de contacto de {alumno.nombre}.</p>
        </div>

        <button className="ia-button primary" disabled type="button">
          Solicitar corrección
        </button>
      </div>

      <div className="ia-demo">Información del estudiante vinculado</div>

      <section className="ia-summary">
        <div className="ia-profile">
          <div className="ia-avatar">{iniciales(alumno.nombre)}</div>
          <div>
            <h2>{alumno.nombre}</h2>
            <p>CURP: {alumno.curp}</p>
          </div>
        </div>

        <div className="ia-summary-grid">
          <div className="ia-summary-item">
            <span>Estado actual</span>
            <strong className="ia-status">{estudiante.estado}</strong>
          </div>
          <div className="ia-summary-item">
            <span>Grado actual</span>
            <strong>{estudiante.grado ?? '—'}</strong>
          </div>
          <div className="ia-summary-item">
            <span>Grupo actual</span>
            <strong>{estudiante.grupo ?? '—'}</strong>
          </div>
          <div className="ia-summary-item">
            <span>Ciclo actual</span>
            <strong>{estudiante.ciclo ?? '—'}</strong>
          </div>
        </div>
      </section>

      <div className="ia-details-grid">
        <div className="ia-column">
          <TarjetaDatos titulo="Datos personales" campos={campos.datosPersonales} />
          <TarjetaDatos titulo="Datos escolares" campos={campos.datosEscolares} />
        </div>
        <div className="ia-column">
          <TarjetaDatos titulo="Datos de contacto" campos={campos.datosContacto} />
          <TarjetaDatos
            titulo="Tutores vinculados"
            campos={campos.tutoresVinculados}
          />
        </div>
      </div>

      <footer className="ia-footer">
        <button
          className="ia-button secondary"
          onClick={onVolver}
          type="button"
        >
          Volver
        </button>
        <div className="ia-footer-actions">
          <button className="ia-button secondary" disabled type="button">
            Descargar información
          </button>
          <button className="ia-button primary" type="button" onClick={onVerKardex}>Ver kardex académico</button>
        </div>
      </footer>
    </div>
  )
}
