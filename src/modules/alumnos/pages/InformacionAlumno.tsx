import type { EstudianteVinculado } from '../data/alumnoMock'
import '../styles/informacion-alumno.css'

interface InformacionAlumnoProps {
  alumno: EstudianteVinculado
  onVolver: () => void
}

function TarjetaDatos({
  titulo,
  campos,
}: {
  titulo: string
  campos: EstudianteVinculado['datosPersonales']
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

export default function InformacionAlumno({
  alumno,
  onVolver,
}: InformacionAlumnoProps) {
  return (
    <div className="informacion-alumno">
      <div className="ia-heading">
        <div>
          <h1>Información del estudiante</h1>
          <p>
            Solo lectura · Datos personales, escolares, de contacto
            y tutores de {alumno.nombre}.
          </p>
        </div>

        <button className="ia-button primary" disabled>
          Solicitar corrección
        </button>
      </div>

      <div className="ia-demo">
        Vista preliminar · Datos simulados
      </div>

      <section className="ia-summary">
        <div className="ia-profile">
          <div className="ia-avatar">{alumno.iniciales}</div>
          <div>
            <h2>{alumno.nombre}</h2>
            <p>CURP: {alumno.curp}</p>
          </div>
        </div>

        <div className="ia-summary-grid">
          <div className="ia-summary-item">
            <span>Estado actual</span>
            <strong className="ia-status">{alumno.estado}</strong>
          </div>

          <div className="ia-summary-item">
            <span>Grado actual</span>
            <strong>{alumno.grado}</strong>
          </div>

          <div className="ia-summary-item">
            <span>Grupo actual</span>
            <strong>{alumno.grupo}</strong>
          </div>

          <div className="ia-summary-item">
            <span>Ciclo actual</span>
            <strong>{alumno.ciclo}</strong>
          </div>
        </div>
      </section>

      <div className="ia-details-grid">
        <div className="ia-column">
          <TarjetaDatos
            titulo="Datos personales"
            campos={alumno.datosPersonales}
          />

          <TarjetaDatos
            titulo="Datos escolares"
            campos={alumno.datosEscolares}
          />
        </div>

        <div className="ia-column">
          <TarjetaDatos
            titulo="Datos de contacto"
            campos={alumno.datosContacto}
          />

          <TarjetaDatos
            titulo="Tutores vinculados"
            campos={alumno.tutoresVinculados}
          />
        </div>
      </div>

      <footer className="ia-footer">
        <button className="ia-button secondary" onClick={onVolver}>
          Volver
        </button>

        <div className="ia-footer-actions">
          <button className="ia-button secondary" disabled>
            Descargar información
          </button>

          <button className="ia-button primary" disabled>
            Solicitar corrección
          </button>
        </div>
      </footer>
    </div>
  )
}