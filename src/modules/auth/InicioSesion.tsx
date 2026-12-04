import { useState, type FormEvent } from 'react'
import './inicio-sesion.css'

interface InicioSesionProps {
  mensaje?: string
  onIniciarSesion: (email: string, password: string) => Promise<void>
}

export default function InicioSesion({
  mensaje,
  onIniciarSesion,
}: InicioSesionProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [procesando, setProcesando] = useState(false)

  async function enviarFormulario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setProcesando(true)
    try {
      await onIniciarSesion(email, password)
      setPassword('')
    } catch (error: unknown) {
      setError(
        error instanceof Error ? error.message : 'No fue posible iniciar sesión.',
      )
    } finally {
      setProcesando(false)
    }
  }

  return (
    <main className="inicio-sesion">
      <section className="is-card" aria-labelledby="is-title">
        <div className="is-brand">
          <span aria-hidden="true" className="is-brand__icon">
            <svg
              fill="none"
              height="20"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
              width="20"
            >
              <path
                d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v16H7.5A2.5 2.5 0 0 0 5 21.5v-16Z"
                strokeWidth="1.8"
              />
              <path d="M5 6v15M9 7h7M9 11h7" strokeWidth="1.8" />
            </svg>
          </span>
          <strong>KGM</strong>
        </div>
        <p className="is-kicker">PORTAL DE PADRES</p>
        <h1 id="is-title">Inicia sesión</h1>
        <p className="is-description">
          Ingresa con la cuenta de tutor registrada por tu institución.
        </p>

        <form className="is-form" onSubmit={enviarFormulario}>
          <label>
            <span>Correo electrónico</span>
            <input
              autoComplete="username"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label>
            <span>Contraseña</span>
            <input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          {(error || mensaje) && (
            <p className="is-error" role="alert">
              {error || mensaje}
            </p>
          )}
          <button disabled={procesando} type="submit">
            {procesando ? 'Validando…' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="is-support">
          ¿No tienes acceso? Solicítalo con la administración de tu escuela.
        </p>
      </section>
    </main>
  )
}
