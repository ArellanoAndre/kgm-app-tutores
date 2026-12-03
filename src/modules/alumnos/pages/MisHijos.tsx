import { useState, type FormEvent } from 'react'
import { estudiantesVinculadosMock, type EstudianteVinculado } from '../data/alumnoMock'
import '../styles/mis-hijos.css'

interface Filtros {
  busqueda: string
  grado: string
  grupo: string
  estado: string
}

interface MisHijosProps {
  onSeleccionarEstudiante: (estudiante: EstudianteVinculado) => void
}

const filtrosIniciales: Filtros = {
  busqueda: '',
  grado: '',
  grupo: '',
  estado: '',
}

export default function MisHijos({
  onSeleccionarEstudiante,
}: MisHijosProps) {
  const [filtros, setFiltros] = useState(filtrosIniciales)
  const [filtrosAplicados, setFiltrosAplicados] = useState(filtrosIniciales)
  const [aviso, setAviso] = useState('')

  const estudiantes = estudiantesVinculadosMock.filter((estudiante) => {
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

  function aplicarFiltros(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFiltrosAplicados(filtros)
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
            setAviso('La vinculación de estudiantes estará disponible al conectar el backend.')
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
            {[...new Set(estudiantesVinculadosMock.map(({ grado }) => grado))].map(
              (grado) => (
                <option key={grado} value={grado}>
                  {grado}
                </option>
              ),
            )}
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
            {[...new Set(estudiantesVinculadosMock.map(({ grupo }) => grupo))].map(
              (grupo) => (
                <option key={grupo} value={grupo}>
                  Grupo {grupo}
                </option>
              ),
            )}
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
            {[...new Set(estudiantesVinculadosMock.map(({ estado }) => estado))].map(
              (estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ),
            )}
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
            <p>
              {estudiantes.length}{' '}
              {estudiantes.length === 1 ? 'estudiante encontrado' : 'estudiantes encontrados'}
            </p>
          </div>
          <span className="mh-total">
            {estudiantes.length} {estudiantes.length === 1 ? 'hijo' : 'hijos'}
          </span>
        </div>

        {estudiantes.length > 0 ? (
          <div className="mh-card-grid">
            {estudiantes.map((estudiante) => (
              <article className="mh-card" key={estudiante.id}>
                <div className="mh-card-heading">
                  <div className="mh-student">
                    <div className="mh-student-avatar" aria-hidden="true">
                      {estudiante.iniciales}
                    </div>
                    <div className="mh-student-name">
                      <h3>{estudiante.nombre}</h3>
                      <span>CURP: {estudiante.curp}</span>
                    </div>
                  </div>
                  <span className="mh-status">
                    <span aria-hidden="true" />
                    {estudiante.estado}
                  </span>
                </div>

                <div className="mh-student-data">
                  <div>
                    <span>Grado</span>
                    <strong>{estudiante.grado}</strong>
                  </div>
                  <div>
                    <span>Grupo</span>
                    <strong>{estudiante.grupo}</strong>
                  </div>
                  <div>
                    <span>Ciclo escolar</span>
                    <strong>{estudiante.ciclo}</strong>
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
                    <span>Docente titular</span>
                    <strong>{estudiante.docente}</strong>
                  </div>
                </div>

                <footer className="mh-card-footer">
                  <span>Actualizado {estudiante.ultimaActualizacion}</span>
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
