import { useState, type ReactNode } from 'react'
import type { SesionUsuario } from '../../modules/auth/authServicio'
import DialogoPerfil from './DialogoPerfil'
import './PortalLayout.css'

interface PortalLayoutProps {
  children: ReactNode
  mensaje?: string
  onCerrarSesion: () => Promise<void>
  onIrACalificaciones: () => void
  onIrAConducta: () => void
  onIrAMisHijos: () => void
  usuario: SesionUsuario
  vistaActiva: 'alumnos' | 'calificaciones' | 'conducta' | 'kardex'
}

export default function PortalLayout({
  children,
  mensaje,
  onCerrarSesion,
  onIrACalificaciones,
  onIrAConducta,
  onIrAMisHijos,
  usuario,
  vistaActiva,
}: PortalLayoutProps) {
  const [perfilAbierto, setPerfilAbierto] = useState(false)
  const iniciales = usuario.nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toLocaleUpperCase()

  return (
    <div className="portal-layout">
      <aside className="portal-sidebar">
        <div className="portal-brand">
          <div className="portal-logo">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path
                d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v16H7.5A2.5 2.5 0 0 0 5 21.5v-16Z"
                strokeWidth="1.8"
              />
              <path d="M5 6v15M9 7h7M9 11h7" strokeWidth="1.8" />
            </svg>
          </div>
          <strong>KGM</strong>
        </div>

        <div className="portal-section-label">
          PORTAL DE PADRES
        </div>

        <nav className="portal-menu" aria-label="Módulos del portal">
          <button
            type="button"
            aria-current={vistaActiva === 'alumnos' ? 'page' : undefined}
            className={`portal-menu-item${vistaActiva === 'alumnos' ? ' activo' : ''}`}
            onClick={onIrAMisHijos}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            Mis hijos
          </button>

          <button
            type="button"
            aria-current={vistaActiva === 'calificaciones' ? 'page' : undefined}
            className={`portal-menu-item${vistaActiva === 'calificaciones' ? ' activo' : ''}`}
            onClick={onIrACalificaciones}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 19V5M4 19h16" />
              <path d="M8 16v-4M12 16V8M16 16V5" />
            </svg>
            Calificaciones
          </button>
          <button
            type="button"
            aria-current={vistaActiva === 'conducta' ? 'page' : undefined}
            className={`portal-menu-item${vistaActiva === 'conducta' ? ' activo' : ''}`}
            onClick={onIrAConducta}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="5" y="3" width="14" height="18" rx="2" />
              <path d="M9 8h6M9 12h6M9 16h4" />
            </svg>
            Conducta
          </button>
        </nav>
      </aside>

      <div className="portal-main">
        <header className="portal-header">
          <div className="portal-search">
            <svg
              width="16"
              height="16"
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
              placeholder="Buscar..."
              aria-label="Buscar"
              disabled
            />
          </div>

          <div className="portal-header-actions">
            <button
              className="portal-notifications"
              type="button"
              aria-label="Notificaciones"
              disabled
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>
            </button>

            <button
              aria-label={`Perfil de ${usuario.nombre}`}
              className="portal-avatar"
              onClick={() => setPerfilAbierto(true)}
              title={usuario.nombre}
              type="button"
            >
              {usuario.foto ? (
                <img alt="" src={usuario.foto} />
              ) : (
                iniciales
              )}
            </button>
          </div>
          {perfilAbierto && (
            <DialogoPerfil
              alCerrar={() => setPerfilAbierto(false)}
              alCerrarSesion={onCerrarSesion}
              usuario={usuario}
            />
          )}
        </header>

        <main className="portal-content">
          {mensaje && (
            <p className="portal-message" role="alert">
              {mensaje}
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  )
}