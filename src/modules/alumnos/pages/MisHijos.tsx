import { useEffect, useState, type FormEvent } from 'react'
import { ErrorApi } from '../../auth/authServicio'
import { listarEstudiantesVinculados } from '../services/alumnosVinculadosServicio'
import type { EstudianteVinculado } from '../types'
import '../styles/mis-hijos.css'

interface Filtros {
  busqueda: string
  grado: string
  grupo: string
  estado: string
}

interface MisHijosProps {
  autoSeleccionarUnico: boolean
  onSeleccionarEstudiante: (estudiante: EstudianteVinculado) => void
  onSesionExpirada: () => void
}

const filtrosIniciales: Filtros = {
  busqueda: '',
  grado: '',
  grupo: '',
  estado: '',
}

function mostrarActualizacion(fecha: string | null): string {
  if (!fecha) return 'Sin fecha de actualización'
  const valor = new Date(fecha)
  if (Number.isNaN(valor.getTime())) return 'Sin fecha de actualización'
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(valor)
}

export default function MisHijos({
  autoSeleccionarUnico,
  onSeleccionarEstudiante,
  onSesionExpirada,
}: MisHijosProps) {
  const [filtros, setFiltros] = useState(filtrosIniciales)
  const [filtrosAplicados, setFiltrosAplicados] = useState(filtrosIniciales)
  const [estudiantes, setEstudiantes] = useState<EstudianteVinculado[]>([])
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')
  const [aviso, setAviso] = useState('')
  const [intentoCarga, setIntentoCarga] = useState(0)

  useEffect(() => {
    let vigente = true
    listarEstudiantesVinculados()
      .then((resultado) => {
        if (!vigente) return
        setEstudiantes(resultado)
        if (autoSeleccionarUnico && resultado.length === 1) {
          onSeleccionarEstudiante(resultado[0])
        }
      })
      .catch((error: unknown) => {
        if (!vigente) return
        if (error instanceof ErrorApi && error.status === 401) {
          onSesionExpirada()
        }
        setErrorCarga(
          error instanceof Error
            ? error.message
            : 'No fue posible obtener los estudiantes vinculados.',
        )
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })

    return () => {
      vigente = false
    }
  }, [
    autoSeleccionarUnico,
    intentoCarga,
    onSeleccionarEstudiante,
    onSesionExpirada,
  ])

  const estudiantesFiltrados = estudiantes.filter((estudiante) => {
    const busqueda = filtrosAplicados.busqueda.trim().toLocaleLowerCase()
    const coincideBusqueda =
      estudiante.nombre.toLocaleLowerCase().includes(busqueda) ||
      estudiante.curp.toLocaleLowerCase().includes(busqueda)

    return (
      coincideBusqueda &&
      (!filtrosAplicados.grado || estudiante.grado === filtrosAplicados.grado) &&
      (!filtrosAplicados.grupo || estudiante.grupo === filtrosAplicados.grupo) &&
      (!filtrosAplicados.estado || estudiante.estado === filtrosAplicados.estado)
    )
  })

  const grados = [
    ...new Set(
      estudiantes
        .map(({ grado }) => grado)
        .filter((grado): grado is string => grado !== null),
    ),
  ]
  const grupos = [
    ...new Set(
      estudiantes
        .map(({ grupo }) => grupo)
        .filter((grupo): grupo is string => grupo !== null),
    ),
  ]
  const estados = [...new Set(estudiantes.map(({ estado }) => estado))]

  function aplicarFiltros(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFiltrosAplicados(filtros)
  }

  function reintentarCarga() {
    setCargando(true)
    setErrorCarga('')
    setIntentoCarga((valor) => valor + 1)
  }

  return (
    <div className="mis-hijos">
      <header className="mh-heading">
        <div>
          <h1>Mis hijos</h1>
          <p>Consulta la información escolar de los estudiantes vinculados a tu cuenta.</p>
        </div>

        <button
          className="mh-link-button"
          type="button"
          onClick={() =>
            setAviso('La vinculación de estudiantes es administrada por la institución.')
          }
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          Vincular hijo
        </button>
      </header>

      <form className="mh-filters" onSubmit={aplicarFiltros}>
        <label className="mh-search">
          <span className="sr-only">Buscar por nombre o CURP</span>
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m16 16 5 5" />
          </svg>
          <input
            type="search"
            placeholder="Buscar por nombre o CURP..."
            value={filtros.busqueda}
            onChange={(event) =>
              setFiltros({ ...filtros, busqueda: event.target.value })
            }
          />
        </label>

        <label className="mh-select">
          <span className="sr-only">Filtrar por grado</span>
          <select
            value={filtros.grado}
            onChange={(event) =>
              setFiltros({ ...filtros, grado: event.target.value })
            }
          >
            <option value="">Todos los grados</option>
            {grados.map((grado) => (
              <option key={grado} value={grado}>
                {grado}
              </option>
            ))}
          </select>
        </label>

        <label className="mh-select">
          <span className="sr-only">Filtrar por grupo</span>
          <select
            value={filtros.grupo}
            onChange={(event) =>
              setFiltros({ ...filtros, grupo: event.target.value })
            }
          >
            <option value="">Todos los grupos</option>
            {grupos.map((grupo) => (
              <option key={grupo} value={grupo}>
                Grupo {grupo}
              </option>
            ))}
          </select>
        </label>

        <label className="mh-select">
          <span className="sr-only">Filtrar por estado</span>
          <select
            value={filtros.estado}
            onChange={(event) =>
              setFiltros({ ...filtros, estado: event.target.value })
            }
          >
            <option value="">Todos los estados</option>
            {estados.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </select>
        </label>

        <button className="mh-search-button" type="submit">
          Buscar
        </button>
      </form>

      {aviso && (
        <p className="mh-notice" role="status">
          {aviso}
        </p>
      )}

      <section className="mh-results" aria-labelledby="mh-results-title">
        <div className="mh-results-heading">
          <div>
            <h2 id="mh-results-title">Estudiantes vinculados</h2>
            {!cargando && !errorCarga && (
              <p>
                {estudiantesFiltrados.length}{' '}
                {estudiantesFiltrados.length === 1
                  ? 'estudiante encontrado'
                  : 'estudiantes encontrados'}
              </p>
            )}
          </div>
          {!cargando && !errorCarga && (
            <span className="mh-total">
              {estudiantes.length} {estudiantes.length === 1 ? 'hijo' : 'hijos'}
            </span>
          )}
        </div>

        {cargando ? (
          <p className="mh-feedback" role="status">
            Cargando estudiantes vinculados…
          </p>
        ) : errorCarga ? (
          <div className="mh-empty" role="alert">
            <p>{errorCarga}</p>
            <button type="button" onClick={reintentarCarga}>
              Reintentar
            </button>
          </div>
        ) : estudiantesFiltrados.length > 0 ? (
          <div className="mh-card-grid">
            {estudiantesFiltrados.map((estudiante) => (
              <article className="mh-card" key={estudiante.id}>
                <div className="mh-card-heading">
                  <div className="mh-student">
                    <div className="mh-student-avatar" aria-hidden="true">
                      {estudiante.nombre
                        .split(/\s+/)
                        .slice(0, 3)
                        .map((parte) => parte[0])
                        .join('')
                        .toLocaleUpperCase()}
                    </div>
                    <div className="mh-student-name">
                      <h3>{estudiante.nombre}</h3>
                      <span>CURP: {estudiante.curp}</span>
                    </div>
                  </div>
                  <span
                    className={
                      estudiante.estado === 'Activo'
                        ? 'mh-status'
                        : 'mh-status mh-status--muted'
                    }
                  >
                    <span aria-hidden="true" />
                    {estudiante.estado}
                  </span>
                </div>

                <div className="mh-student-data">
                  <div>
                    <span>Grado</span>
                    <strong>{estudiante.grado ?? 'Sin inscripción'}</strong>
                  </div>
                  <div>
                    <span>Grupo</span>
                    <strong>{estudiante.grupo ?? '—'}</strong>
                  </div>
                  <div>
                    <span>Ciclo escolar</span>
                    <strong>{estudiante.ciclo ?? '—'}</strong>
                  </div>
                </div>

                <div className="mh-teacher">
                  <div className="mh-teacher-icon" aria-hidden="true">
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
                      <path d="M5 21a7 7 0 0 1 14 0M18 8a3 3 0 0 1 0 6" />
                    </svg>
                  </div>
                  <div>
                    <span>Docentes asignados</span>
                    <strong>
                      {estudiante.docentesAsignados.length > 0
                        ? estudiante.docentesAsignados.join(', ')
                        : 'Sin asignaciones activas'}
                    </strong>
                  </div>
                </div>

                <footer className="mh-card-footer">
                  <span>
                    Actualizado {mostrarActualizacion(estudiante.ultimaActualizacion)}
                  </span>
                  <button
                    className="mh-details-button"
                    type="button"
                    onClick={() => onSeleccionarEstudiante(estudiante)}
                    aria-label={`Ver información de ${estudiante.nombre}`}
                  >
                    Ver información
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </button>
                </footer>
              </article>
            ))}
          </div>
        ) : estudiantes.length === 0 ? (
          <div className="mh-empty">
            <p>No tienes estudiantes vinculados a esta cuenta. Contacta a la administración de tu institución.</p>
          </div>
        ) : (
          <div className="mh-empty">
            <p>No se encontraron estudiantes con esos filtros.</p>
            <button
              type="button"
              onClick={() => {
                setFiltros(filtrosIniciales)
                setFiltrosAplicados(filtrosIniciales)
              }}
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
