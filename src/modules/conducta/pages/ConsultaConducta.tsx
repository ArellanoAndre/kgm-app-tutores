import { useEffect, useState } from 'react'
import { ErrorApi } from '../../auth/authServicio'
import { listarEstudiantesVinculados } from '../../alumnos/services/alumnosVinculadosServicio'
import type { EstudianteVinculado } from '../../alumnos/types'
import { obtenerReportesAlumno } from '../services/conductaServicio'
import type { ReporteAlumno } from '../types'
import '../styles/consulta-conducta.css'

interface Props {
  alumnoInicialId?: number | null
  onSesionExpirada: () => void
}

function fechaTexto(fecha: string) {
  return new Date(fecha).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function normalizar(texto: string) {
  return texto.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function Estado({ estado }: { estado: string }) {
  const clase = estado === 'En seguimiento'
    ? 'seguimiento'
    : estado === 'Resuelto'
      ? 'resuelto'
      : 'cerrado'

  return <span className={`conducta-estado ${clase}`}>{estado}</span>
}

export default function ConsultaConducta({
  alumnoInicialId = null,
  onSesionExpirada,
}: Props) {
  const [estudiantes, setEstudiantes] = useState<EstudianteVinculado[]>([])
  const [alumnoId, setAlumnoId] = useState<number | null>(null)
  const [reportes, setReportes] = useState<ReporteAlumno[]>([])
  const [seleccionadoId, setSeleccionadoId] = useState<number | null>(null)
  const [cargandoAlumnos, setCargandoAlumnos] = useState(true)
  const [cargandoReportes, setCargandoReportes] = useState(false)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)

  const [busqueda, setBusqueda] = useState('')
  const [ciclo, setCiclo] = useState('')
  const [tipo, setTipo] = useState('')
  const [estado, setEstado] = useState('')
  const [filtros, setFiltros] = useState({
    busqueda: '', ciclo: '', tipo: '', estado: '',
  })

  useEffect(() => {
    let vigente = true

    listarEstudiantesVinculados()
      .then((datos) => {
        if (!vigente) return
        setEstudiantes(datos)
        const inicial = datos.find((a) => a.id === alumnoInicialId)
        const elegido = inicial?.id ?? datos[0]?.id ?? null
        setCargandoReportes(elegido !== null)
        setAlumnoId(elegido)
      })
      .catch((e: unknown) => {
        if (!vigente) return
        if (e instanceof ErrorApi && e.status === 401) {
          onSesionExpirada()
        }
        setError(e instanceof Error ? e.message : 'Error al consultar estudiantes.')
      })
      .finally(() => {
        if (vigente) setCargandoAlumnos(false)
      })

    return () => { vigente = false }
  }, [alumnoInicialId, onSesionExpirada])

  useEffect(() => {
    if (alumnoId === null) return
    let vigente = true

    obtenerReportesAlumno(alumnoId)
      .then((datos) => {
        if (!vigente) return
        setReportes(datos)
        setSeleccionadoId(datos[0]?.id ?? null)
      })
      .catch((e: unknown) => {
        if (!vigente) return
        if (e instanceof ErrorApi && e.status === 401) {
          onSesionExpirada()
        }
        setError(e instanceof Error ? e.message : 'Error al consultar reportes.')
      })
      .finally(() => {
        if (vigente) setCargandoReportes(false)
      })

    return () => { vigente = false }
  }, [alumnoId, intento, onSesionExpirada])

  const alumno = estudiantes.find((a) => a.id === alumnoId)
  const ciclos = Array.from(new Map(
    reportes.map((r) => [r.cicloId, r.ciclo]),
  ))
  const tipos = [...new Set(reportes.map((r) => r.tipo))]
  const estados = [...new Set(reportes.map((r) => r.estado))]

  const visibles = reportes.filter((r) =>
    (!filtros.ciclo || String(r.cicloId) === filtros.ciclo) &&
    (!filtros.tipo || r.tipo === filtros.tipo) &&
    (!filtros.estado || r.estado === filtros.estado) &&
    normalizar(`${r.asunto} ${fechaTexto(r.fecha)} ${r.fecha}`)
      .includes(normalizar(filtros.busqueda.trim())),
  )

  const seleccionado = visibles.find((r) => r.id === seleccionadoId)
    ?? visibles[0]

  function cambiarAlumno(id: number) {
    setReportes([])
    setSeleccionadoId(null)
    setError('')
    setBusqueda('')
    setCiclo('')
    setTipo('')
    setEstado('')
    setFiltros({ busqueda: '', ciclo: '', tipo: '', estado: '' })
    setCargandoReportes(true)
    setAlumnoId(id)
  }

  return (
    <section className="conducta">
      <header className="conducta-encabezado">
        <div>
          <h1>Reportes administrativos y de conducta</h1>
          <p>
            Solo lectura · Reportes registrados
            {alumno ? ` para ${alumno.nombre}` : ''}.
          </p>
        </div>
        <span className="conducta-solo-lectura">Solo lectura</span>
      </header>

      <form
        className="conducta-filtros"
        onSubmit={(e) => {
          e.preventDefault()
          setFiltros({ busqueda, ciclo, tipo, estado })
        }}
      >
        <label>
          Buscar reporte
          <input
            value={busqueda}
            placeholder="Buscar por asunto o fecha..."
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </label>

        <label>
          Estudiante
          <select
            value={alumnoId ?? ''}
            disabled={cargandoAlumnos || estudiantes.length === 0}
            onChange={(e) => cambiarAlumno(Number(e.target.value))}
          >
            {estudiantes.length === 0 && <option value="">Sin estudiantes</option>}
            {estudiantes.map((a) => (
              <option key={a.id} value={a.id}>{a.nombre}</option>
            ))}
          </select>
        </label>

        <label>
          Ciclo escolar
          <select value={ciclo} onChange={(e) => setCiclo(e.target.value)}>
            <option value="">Todos</option>
            {ciclos.map(([id, nombre]) => (
              <option key={id} value={id}>{nombre}</option>
            ))}
          </select>
        </label>

        <label>
          Tipo
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Todos</option>
            {tipos.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>

        <label>
          Estado
          <select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos</option>
            {estados.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>

        <button className="conducta-primario" type="submit">Buscar</button>
      </form>

      {error ? (
        <div className="conducta-panel" role="alert">
          <p>{error}</p>
          {alumnoId !== null && (
            <button
              className="conducta-primario"
              onClick={() => {
                setError('')
                setCargandoReportes(true)
                setIntento((n) => n + 1)
              }}
            >Reintentar</button>
          )}
        </div>
      ) : cargandoAlumnos || cargandoReportes ? (
        <div className="conducta-panel" role="status">Cargando reportes...</div>
      ) : (
        <>
          <div className="conducta-panel">
            <div className="conducta-panel-header">
              <div>
                <h2>Reportes recientes</h2>
                <p>{visibles.length} reportes disponibles</p>
              </div>
              {seleccionado && <span>1 seleccionado</span>}
            </div>

            {visibles.length === 0 ? (
              <div className="conducta-vacio" role="status">
                <h3>{!alumno
                  ? 'No hay estudiantes vinculados'
                  : reportes.length === 0
                    ? 'No hay reportes registrados'
                    : 'No se encontraron reportes'}</h3>
                <p>{reportes.length === 0
                  ? 'Los reportes del estudiante aparecerán en este espacio.'
                  : 'Prueba con otros filtros de búsqueda.'}</p>
              </div>
            ) : (
              <div className="conducta-tabla-contenedor">
                <table className="conducta-tabla">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Tipo</th>
                      <th>Asunto</th>
                      <th>Estado</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibles.map((r) => (
                      <tr key={r.id} className={
                        seleccionado?.id === r.id ? 'seleccionado' : ''
                      }>
                        <td>{fechaTexto(r.fecha)}</td>
                        <td>{r.tipo}</td>
                        <td>{r.asunto}</td>
                        <td><Estado estado={r.estado} /></td>
                        <td>
                          <button
                            type="button"
                            aria-pressed={seleccionado?.id === r.id}
                            className="conducta-ver"
                            onClick={() => setSeleccionadoId(r.id)}
                          >Ver reporte</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {seleccionado && (
            <article className="conducta-panel conducta-detalle">
              <div className="conducta-panel-header">
                <div>
                  <h2>Reporte seleccionado</h2>
                  <p>{alumno?.nombre} · Ciclo {seleccionado.ciclo}</p>
                </div>
                <Estado estado={seleccionado.estado} />
              </div>

              <div className="conducta-datos">
                <div><small>FECHA</small><strong>{fechaTexto(seleccionado.fecha)}</strong></div>
                <div><small>TIPO</small><strong>{seleccionado.tipo}</strong></div>
                <div><small>DOCENTE</small><strong>{seleccionado.docente ?? 'No registrado'}</strong></div>
                <div>
                  <small>ÚLTIMA ACTUALIZACIÓN</small>
                  <strong>{new Date(seleccionado.ultimaActualizacion).toLocaleString('es-MX')}</strong>
                </div>
              </div>

              <div className="conducta-descripcion">
                <h3>{seleccionado.asunto}</h3>
                <small>Descripción del reporte</small>
                <p>{seleccionado.descripcion}</p>
              </div>

              <footer className="conducta-pie">
                <span>Reporte #{seleccionado.id}</span>
                <button
                  className="conducta-ver"
                  onClick={() => window.print()}
                >Imprimir / Guardar PDF</button>
              </footer>
            </article>
          )}
        </>
      )}
    </section>
  )
}