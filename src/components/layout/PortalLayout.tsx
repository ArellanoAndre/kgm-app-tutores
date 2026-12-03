import type { ReactNode } from 'react'
import './PortalLayout.css'

interface PortalLayoutProps {
  children: ReactNode
  moduloActivo: string
}

export default function PortalLayout({
  children,
  moduloActivo,
}: PortalLayoutProps) {
  return (
    <div className="portal-layout">
      <aside className="portal-sidebar">
        <div className="portal-brand">
          <div className="portal-logo">
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 7v14" />
              <path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2z" />
            </svg>
          </div>
          <strong>KGM</strong>
        </div>

        <div className="portal-section-label">
          PORTAL DE PADRES
        </div>

        <nav className="portal-menu" aria-label="Modulos del portal">
          <button
            type="button"
            aria-current={moduloActivo === 'informacion' ? 'page' : undefined}
            className={
              moduloActivo === 'informacion'
                ? 'portal-menu-item activo'
                : 'portal-menu-item'
            }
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
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M7 3v4M17 3v4M3 10h18" />
            </svg>
            Información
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

            <div className="portal-avatar" title="Juan García">
              JG
            </div>
          </div>
        </header>

        <main className="portal-content">
          {children}
        </main>
      </div>
    </div>
  )
}