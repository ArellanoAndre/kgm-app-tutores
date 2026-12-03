import { useEffect, useRef, useState } from 'react'
import { ErrorApi } from '../../auth/authServicio'
import { listarEstudiantesVinculados } from '../../alumnos/services/alumnosVinculadosServicio'
import type { EstudianteVinculado } from '../../alumnos/types'
import {
  obtenerCalificaciones,
  obtenerOpcionesCalificaciones,
} from '../services/calificacionesServicio'
import type {
  ConsultaCalificaciones,
  EstadoCalificacion,
  OpcionesCalificaciones,
} from '../types'
import '../styles/consulta-calificaciones.css'

interface ConsultaCalificacionesProps {
  alumnoInicialId?: number | null
  onSesionExpirada: () => void
}

const ESTADOS: Record<
  EstadoCalificacion,
  { texto: string; modificador: string }
> = {
  APROBADO: { texto: 'Acreditado', modificador: 'aprobado' },
  EN_RIESGO: { texto: 'En riesgo', modificador: 'riesgo' },
  SIN_CALIFICAR: { texto: 'Sin calificar', modificador: 'pendiente' },
}

function formatearNota(valor: number | null): string {
  if (valor === null || !Number.isFinite(valor)) return '—'
  return valor.toFixed(1)
}

function EstadoBadge({ estado }: { estado: EstadoCalificacion }) {
  const configuracion = ESTADOS[estado]
  return (
    <span className={`cdc-status cdc-status--${configuracion.modificador}`}>
      {configuracion.texto}
    </span>
  )
}

function crearResumenGeneral(consulta: ConsultaCalificaciones): string {
  const { resumen, materias } = consulta
  if (resumen.promedioGeneral === null) {
    return 'No hay calificaciones registradas para el periodo seleccionado.'
  }

  const base = `${resumen.materiasCalificadas} de ${resumen.totalMaterias} materias evaluadas · ${formatearNota(resumen.promedioGeneral)} de promedio general.`
  const faltantes = resumen.totalMaterias - resumen.materiasCalificadas
  const todasAcreditadas =
    faltantes === 0 &&
    materias.every((materia) => materia.estado !== 'EN_RIESGO')

  if (todasAcreditadas) {
    return `${base} Todas las materias están acreditadas en el periodo seleccionado.`
  }
  if (faltantes > 0) {
    return `${base} El promedio considera únicamente las materias con calificación registrada.`
  }

  return `${base} Hay materias en riesgo en el periodo seleccionado.`
}

export default function ConsultaCalificaciones({
  alumnoInicialId = null,
  onSesionExpirada,
}: ConsultaCalificacionesProps) {
  const [estudiantes, setEstudiantes] = useState<EstudianteVinculado[]>([])
  const [alumnoId, setAlumnoId] = useState<number | null>(null)
  const [opciones, setOpciones] = useState<OpcionesCalificaciones | null>(null)
  const [cicloId, setCicloId] = useState<number | null>(null)
  const [numeroPeriodo, setNumeroPeriodo] = useState<number | null>(null)
  const [consulta, setConsulta] = useState<ConsultaCalificaciones | null>(null)

  const [cargandoEstudiantes, setCargandoEstudiantes] = useState(true)
  const [errorEstudiantes, setErrorEstudiantes] = useState('')
  const [intentoEstudiantes, setIntentoEstudiantes] = useState(0)

  const [cargandoOpciones, setCargandoOpciones] = useState(false)
  const [errorOpciones, setErrorOpciones] = useState('')
  const [intentoOpciones, setIntentoOpciones] = useState(0)

  const [cargandoCalificaciones, setCargandoCalificaciones] = useState(false)
  const [errorCalificaciones, setErrorCalificaciones] = useState('')
  const [intentoCalificaciones, setIntentoCalificaciones] = useState(0)
  const alumnoIdActual = useRef<number | null>(null)

  useEffect(() => {
    alumnoIdActual.current = alumnoId
  }, [alumnoId])

  useEffect(() => {
    let vigente = true

    listarEstudiantesVinculados()
      .then((resultado) => {
        if (!vigente) return
        setErrorEstudiantes('')
        setEstudiantes(resultado)
        const alumnoElegido =
          alumnoIdActual.current !== null &&
          resultado.some((item) => item.id === alumnoIdActual.current)
            ? alumnoIdActual.current
            : alumnoInicialId !== null &&
                resultado.some((item) => item.id === alumnoInicialId)
              ? alumnoInicialId
              : resultado[0]?.id ?? null

        if (alumnoElegido !== alumnoIdActual.current) {
          setCargandoOpciones(alumnoElegido !== null)
          setErrorOpciones('')
          setOpciones(null)
          setCicloId(null)
          setNumeroPeriodo(null)
          setConsulta(null)
          setCargandoCalificaciones(false)
          setErrorCalificaciones('')
        }
        setAlumnoId(alumnoElegido)
      })
      .catch((error: unknown) => {
        if (!vigente) return
        if (error instanceof ErrorApi && error.status === 401) {
          onSesionExpirada()
        }
        setErrorEstudiantes(
          error instanceof Error
            ? error.message
            : 'No fue posible obtener los estudiantes vinculados.',
        )
      })
      .finally(() => {
        if (vigente) setCargandoEstudiantes(false)
      })

    return () => {
      vigente = false
    }
  }, [alumnoInicialId, intentoEstudiantes, onSesionExpirada])

  useEffect(() => {
    if (alumnoId === null) return

    let vigente = true
    obtenerOpcionesCalificaciones(alumnoId)
      .then((resultado) => {
        if (!vigente) return
        setErrorOpciones('')
        setOpciones(resultado)
        const cicloInicial =
          resultado.ciclos.find((ciclo) => ciclo.periodos.length > 0) ??
          resultado.ciclos[0] ??
          null
        const periodoInicial = cicloInicial?.periodos[0]?.numero ?? null
        setCicloId(cicloInicial?.id ?? null)
        setNumeroPeriodo(periodoInicial)
        setErrorCalificaciones('')
        setConsulta(null)
        setCargandoCalificaciones(
          cicloInicial !== null && periodoInicial !== null,
        )
      })
      .catch((error: unknown) => {
        if (!vigente) return
        if (error instanceof ErrorApi && error.status === 401) {
          onSesionExpirada()
        }
        setCargandoCalificaciones(false)
        setErrorOpciones(
          error instanceof Error
            ? error.message
            : 'No fue posible obtener los ciclos y periodos del estudiante.',
        )
      })
      .finally(() => {
        if (vigente) setCargandoOpciones(false)
      })

    return () => {
      vigente = false
    }
  }, [alumnoId, intentoOpciones, onSesionExpirada])

  useEffect(() => {
    if (alumnoId === null || cicloId === null || numeroPeriodo === null) return

    let vigente = true
    obtenerCalificaciones(alumnoId, { cicloId, numeroPeriodo })
      .then((resultado) => {
        if (!vigente) return
        setErrorCalificaciones('')
        setConsulta(resultado)
      })
      .catch((error: unknown) => {
        if (!vigente) return
        if (error instanceof ErrorApi && error.status === 401) {
          onSesionExpirada()
        }
        setErrorCalificaciones(
          error instanceof Error
            ? error.message
            : 'No fue posible obtener las calificaciones del estudiante.',
        )
      })
      .finally(() => {
        if (vigente) setCargandoCalificaciones(false)
      })

    return () => {
      vigente = false
    }
  }, [
    alumnoId,
    cicloId,
    numeroPeriodo,
    intentoCalificaciones,
    onSesionExpirada,
  ])

  const cicloSeleccionado =
    opciones?.ciclos.find((ciclo) => ciclo.id === cicloId) ?? null
  const periodosDisponibles = cicloSeleccionado?.periodos ?? []
  const sinEstudiantes = !cargandoEstudiantes && estudiantes.length === 0
  const sinCiclos =
    !cargandoOpciones &&
    !errorOpciones &&
    opciones !== null &&
    opciones.ciclos.length === 0
  const sinPeriodos =
    !cargandoOpciones &&
    !errorOpciones &&
    cicloSeleccionado !== null &&
    periodosDisponibles.length === 0

  function reintentarEstudiantes() {
    setCargandoEstudiantes(true)
    setErrorEstudiantes('')
    setIntentoEstudiantes((valor) => valor + 1)
  }

  function reintentarOpciones() {
    setCargandoOpciones(true)
    setErrorOpciones('')
    setConsulta(null)
    setCargandoCalificaciones(false)
    setIntentoOpciones((valor) => valor + 1)
  }

  function reintentarCalificaciones() {
    setCargandoCalificaciones(true)
    setErrorCalificaciones('')
    setConsulta(null)
    setIntentoCalificaciones((valor) => valor + 1)
  }

  function cambiarAlumno(valor: string) {
    const id = Number(valor)
    const siguiente = Number.isInteger(id) && id > 0 ? id : null
    setCargandoOpciones(siguiente !== null)
    setErrorOpciones('')
    setOpciones(null)
    setCicloId(null)
    setNumeroPeriodo(null)
    setConsulta(null)
    setCargandoCalificaciones(false)
    setErrorCalificaciones('')
    setAlumnoId(siguiente)
  }

  function cambiarCiclo(valor: string) {
    const id = Number(valor)
    const ciclo =
      opciones?.ciclos.find((opcion) => opcion.id === id) ?? null
    const periodo = ciclo?.periodos[0]?.numero ?? null
    setCicloId(ciclo?.id ?? null)
    setNumeroPeriodo(periodo)
    setConsulta(null)
    setErrorCalificaciones('')
    setCargandoCalificaciones(ciclo !== null && periodo !== null)
  }

  function cambiarPeriodo(valor: string) {
    const numero = Number(valor)
    const siguiente =
      Number.isInteger(numero) && numero > 0 ? numero : null
    setNumeroPeriodo(siguiente)
    setConsulta(null)
    setErrorCalificaciones('')
    setCargandoCalificaciones(siguiente !== null)
  }

  return (
    <div className="consulta-calificaciones">
      <header className="cdc-heading">
        <div>
          <h1>Consulta detallada de calificaciones</h1>
          <p>
            Solo lectura. Consulta el desempeño del alumno en el ciclo y
            periodo seleccionados.
          </p>
        </div>
      </header>

      <form className="cdc-filters" onSubmit={(event) => event.preventDefault()}>
        <label className="cdc-field">
          <span>Alumno</span>
          <select
            value={alumnoId ?? ''}
            onChange={(event) => cambiarAlumno(event.target.value)}
            disabled={cargandoEstudiantes || sinEstudiantes}
          >
            {cargandoEstudiantes && (
              <option value="">Cargando estudiantes…</option>
            )}
            {!cargandoEstudiantes && estudiantes.length === 0 && (
              <option value="">Sin estudiantes vinculados</option>
            )}
            {!cargandoEstudiantes &&
              estudiantes.map((estudiante) => (
                <option key={estudiante.id} value={estudiante.id}>
                  {estudiante.nombre}
                </option>
              ))}
          </select>
        </label>

        <label className="cdc-field">
          <span>Ciclo escolar</span>
          <select
            value={cicloId ?? ''}
            onChange={(event) => cambiarCiclo(event.target.value)}
            disabled={
              cargandoEstudiantes ||
              cargandoOpciones ||
              !opciones ||
              opciones.ciclos.length === 0
            }
          >
            {cargandoOpciones && <option value="">Cargando ciclos…</option>}
            {!cargandoOpciones && opciones?.ciclos.length === 0 && (
              <option value="">Sin ciclos disponibles</option>
            )}
            {!cargandoOpciones &&
              opciones?.ciclos.map((ciclo) => (
                <option key={ciclo.id} value={ciclo.id}>
                  {ciclo.nombre}
                </option>
              ))}
          </select>
        </label>

        <label className="cdc-field">
          <span>Periodo</span>
          <select
            value={numeroPeriodo ?? ''}
            onChange={(event) => cambiarPeriodo(event.target.value)}
            disabled={
              cargandoOpciones || periodosDisponibles.length === 0
            }
          >
            {cargandoOpciones && <option value="">Cargando periodos…</option>}
            {!cargandoOpciones && periodosDisponibles.length === 0 && (
              <option value="">Sin periodos disponibles</option>
            )}
            {!cargandoOpciones &&
              periodosDisponibles.map((periodo) => (
                <option key={periodo.numero} value={periodo.numero}>
                  {periodo.nombre}
                </option>
              ))}
          </select>
        </label>
      </form>

      {consulta && (
        <section className="cdc-context" aria-labelledby="cdc-context-title">
          <h2 className="sr-only" id="cdc-context-title">
            Datos del alumno y del periodo consultado
          </h2>
          <div>
            <span>Alumno</span>
            <strong>{consulta.alumno.nombre}</strong>
          </div>
          <div>
            <span>Grado</span>
            <strong>{consulta.grado.nombre}</strong>
          </div>
          <div>
            <span>Grupo</span>
            <strong>{consulta.grupo.nombre}</strong>
          </div>
          <div>
            <span>Ciclo</span>
            <strong>{consulta.ciclo.nombre}</strong>
          </div>
          <div>
            <span>Periodo</span>
            <strong>{consulta.periodo.nombre}</strong>
          </div>
        </section>
      )}

      <div className="cdc-results" aria-busy={cargandoCalificaciones}>
        {errorEstudiantes ? (
          <div className="cdc-feedback cdc-feedback--error" role="alert">
            <p>{errorEstudiantes}</p>
            <button
              className="cdc-button cdc-button--secondary"
              type="button"
              onClick={reintentarEstudiantes}
            >
              Reintentar
            </button>
          </div>
        ) : cargandoEstudiantes ? (
          <p className="cdc-feedback" role="status">
            Cargando estudiantes vinculados…
          </p>
        ) : sinEstudiantes ? (
          <div className="cdc-feedback">
            <p>
              No tienes estudiantes vinculados a esta cuenta. Contacta a la
              administración de tu institución.
            </p>
          </div>
        ) : errorOpciones ? (
          <div className="cdc-feedback cdc-feedback--error" role="alert">
            <p>{errorOpciones}</p>
            <button
              className="cdc-button cdc-button--secondary"
              type="button"
              onClick={reintentarOpciones}
            >
              Reintentar
            </button>
          </div>
        ) : cargandoOpciones ? (
          <p className="cdc-feedback" role="status">
            Cargando ciclos y periodos…
          </p>
        ) : sinCiclos ? (
          <div className="cdc-feedback">
            <p>
              El estudiante no tiene ciclos escolares con información
              académica disponible.
            </p>
          </div>
        ) : sinPeriodos ? (
          <div className="cdc-feedback">
            <p>
              El ciclo seleccionado no tiene periodos con información
              académica disponible.
            </p>
          </div>
        ) : errorCalificaciones ? (
          <div className="cdc-feedback cdc-feedback--error" role="alert">
            <p>{errorCalificaciones}</p>
            <button
              className="cdc-button cdc-button--secondary"
              type="button"
              onClick={reintentarCalificaciones}
            >
              Reintentar
            </button>
          </div>
        ) : cargandoCalificaciones ? (
          <p className="cdc-feedback" role="status">
            Cargando calificaciones…
          </p>
        ) : consulta && consulta.materias.length === 0 ? (
          <div className="cdc-feedback">
            <p>
              No hay materias ni calificaciones registradas para el periodo
              seleccionado.
            </p>
          </div>
        ) : consulta ? (
          <>
            <section
              className="cdc-summary-section"
              aria-labelledby="cdc-summary-title"
            >
              <div className="cdc-section-heading">
                <div>
                  <h2 id="cdc-summary-title">Resumen por materia</h2>
                  <p>
                    {consulta.resumen.materiasCalificadas}{' '}
                    {consulta.resumen.materiasCalificadas === 1
                      ? 'materia evaluada'
                      : 'materias evaluadas'}{' '}
                    · {formatearNota(consulta.resumen.promedioGeneral)} de
                    promedio general
                  </p>
                </div>
                <EstadoBadge estado={consulta.resumen.estadoGeneral} />
              </div>

              <div className="cdc-subject-grid">
                {consulta.materias.map((materia) => (
                  <article className="cdc-subject-card" key={materia.id}>
                    <span>{materia.nombre}</span>
                    <strong>{formatearNota(materia.promedio)}</strong>
                  </article>
                ))}
              </div>
            </section>

            <section className="cdc-table-card" aria-labelledby="cdc-table-title">
              <h2 className="sr-only" id="cdc-table-title">
                Calificaciones por materia
              </h2>
              <div
                className="cdc-table-scroll"
                role="region"
                aria-label="Calificaciones por materia"
                tabIndex={0}
              >
                <table>
                  <caption className="sr-only">
                    Calificaciones de {consulta.alumno.nombre} en{' '}
                    {consulta.periodo.nombre} del ciclo {consulta.ciclo.nombre}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Materia</th>
                      <th scope="col">Calificación del periodo</th>
                      <th scope="col">Promedio</th>
                      <th scope="col">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {consulta.materias.map((materia) => (
                      <tr key={materia.id}>
                        <th scope="row">{materia.nombre}</th>
                        <td>{formatearNota(materia.calificacion)}</td>
                        <td>{formatearNota(materia.promedio)}</td>
                        <td>
                          <EstadoBadge estado={materia.estado} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section
              className="cdc-general-summary"
              aria-labelledby="cdc-general-title"
            >
              <div>
                <h2 id="cdc-general-title">Resumen general</h2>
                <p>{crearResumenGeneral(consulta)}</p>
              </div>
              <button
                className="cdc-button cdc-button--visual"
                type="button"
                disabled
                aria-label="Ver boleta, disponible próximamente"
                title="Disponible próximamente"
              >
                Ver boleta
              </button>
            </section>
          </>
        ) : null}
      </div>
    </div>
  )
}
