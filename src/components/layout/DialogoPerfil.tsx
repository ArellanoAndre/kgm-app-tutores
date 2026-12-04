import { useState } from 'react'
import type { SesionUsuario } from '../../modules/auth/authServicio'
import './DialogoPerfil.css'

interface DialogoPerfilProps {
  alCerrar: () => void
  alCerrarSesion: () => Promise<void>
  usuario: SesionUsuario
}

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toLocaleUpperCase()
}

export default function DialogoPerfil({
  alCerrar,
  alCerrarSesion,
  usuario,
}: DialogoPerfilProps) {
  const [procesando, setProcesando] = useState(false)

  async function manejarCierreSesion() {
    setProcesando(true)
    try {
      await alCerrarSesion()
      alCerrar()
    } finally {
      setProcesando(false)
    }
  }

  return (
    <div
      className="dialogo-perfil__fondo"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) alCerrar()
      }}
    >
      <section
        aria-labelledby="dialogo-perfil-titulo"
        aria-modal="true"
        className="dialogo-perfil"
        role="dialog"
      >
        <button
          aria-label="Cerrar"
          className="dialogo-perfil__cerrar"
          onClick={alCerrar}
          type="button"
        >
          ×
        </button>

        <div className="dialogo-perfil__cuenta">
          <div className="dialogo-perfil__avatar">
            {usuario.foto ? (
              <img alt="" src={usuario.foto} />
            ) : (
              <span>{iniciales(usuario.nombre)}</span>
            )}
          </div>
          <h2 id="dialogo-perfil-titulo">Tu cuenta</h2>
          <strong>{usuario.nombre}</strong>
          <span>{usuario.email}</span>
          <small>{usuario.rol}</small>
          <button
            className="dialogo-perfil__boton dialogo-perfil__boton--secundario"
            disabled={procesando}
            onClick={() => void manejarCierreSesion()}
            type="button"
          >
            {procesando ? 'Cerrando sesión…' : 'Cerrar sesión'}
          </button>
        </div>
      </section>
    </div>
  )
}
