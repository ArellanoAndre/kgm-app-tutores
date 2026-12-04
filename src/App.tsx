import { useCallback, useEffect, useState } from 'react'
import PortalLayout from './components/layout/PortalLayout'
import InformacionAlumno from './modules/alumnos/pages/InformacionAlumno'
import MisHijos from './modules/alumnos/pages/MisHijos'
import type { EstudianteVinculado } from './modules/alumnos/types'
import InicioSesion from './modules/auth/InicioSesion'
import ConsultaCalificaciones from './modules/calificaciones/pages/ConsultaCalificaciones'
import {
  cerrarSesionUsuario,
  iniciarSesionUsuario,
  restaurarSesionUsuario,
  type SesionUsuario,
} from './modules/auth/authServicio'

import ConsultaConducta from './modules/conducta/pages/ConsultaConducta'
import VerKardex from './modules/kardex/pages/VerKardex'

type VistaPortal = 'alumnos' | 'calificaciones' | 'conducta' | 'kardex'

function App() {
  const [sesion, setSesion] = useState<SesionUsuario | null>(null)
  const [restaurandoSesion, setRestaurandoSesion] = useState(true)
  const [mensajeSesion, setMensajeSesion] = useState('')
  const [vista, setVista] = useState<VistaPortal>('alumnos')
  const [autoSeleccionarUnico, setAutoSeleccionarUnico] = useState(true)
  const [estudianteSeleccionado, setEstudianteSeleccionado] =
    useState<EstudianteVinculado | null>(null)

  useEffect(() => {
    let vigente = true
    restaurarSesionUsuario()
      .then(async (usuario) => {
        if (!vigente || !usuario) return
        if (usuario.rol !== 'TUTOR') {
          try {
            await cerrarSesionUsuario()
          } catch {
            if (vigente) {
              setMensajeSesion(
                'Este portal es exclusivo para cuentas de tutor. No se pudo cerrar la sesión anterior; inténtalo de nuevo.',
              )
            }

  function irAKardex() { setVista('kardex') }
            return
          }
          if (vigente) {
            setMensajeSesion('Este portal es exclusivo para cuentas de tutor.')
          }
          return
        }
        setSesion(usuario)
      })
      .catch((error: unknown) => {
        if (!vigente) return
        setMensajeSesion(
          error instanceof Error
            ? error.message
            : 'No fue posible comprobar la sesión.',
        )
      })
      .finally(() => {
        if (vigente) setRestaurandoSesion(false)
      })

    return () => {
      vigente = false
    }
  }, [])

  async function iniciarSesion(email: string, password: string) {
    setMensajeSesion('')
    const usuario = await iniciarSesionUsuario(email, password)
    if (usuario.rol !== 'TUTOR') {
      try {
        await cerrarSesionUsuario()
      } catch {
        throw new Error(
          'Esta cuenta no es de tutor y no se pudo cerrar su sesión. Inténtalo de nuevo.',
        )
      }
      throw new Error('Este portal es exclusivo para cuentas de tutor.')
    }
    setSesion(usuario)
    setVista('alumnos')
    setAutoSeleccionarUnico(true)
    setEstudianteSeleccionado(null)
  }

  async function cerrarSesion() {
    try {
      await cerrarSesionUsuario()
      setSesion(null)
      setVista('alumnos')
      setAutoSeleccionarUnico(true)
      setEstudianteSeleccionado(null)
      setMensajeSesion('')
    } catch (error: unknown) {
      setMensajeSesion(
        error instanceof Error
          ? error.message
          : 'No fue posible cerrar la sesión. Inténtalo de nuevo.',
      )
    }
  }

  const invalidarSesion = useCallback(() => {
    setSesion(null)
    setVista('alumnos')
    setEstudianteSeleccionado(null)
    setMensajeSesion('La sesión expiró. Inicia sesión de nuevo.')
  }, [])

  function volverAMisHijos() {
    setVista('alumnos')
    setEstudianteSeleccionado(null)
    setAutoSeleccionarUnico(false)
  }

  function irACalificaciones() {
    setVista('calificaciones')
  }

  if (restaurandoSesion) {
    return (
      <main className="portal-startup" role="status">
        Comprobando tu sesión…
      </main>
    )
  }

  if (!sesion) {
    return (
      <InicioSesion mensaje={mensajeSesion} onIniciarSesion={iniciarSesion} />
    )
  }

  return (
    <PortalLayout
      mensaje={mensajeSesion}
      onCerrarSesion={cerrarSesion}
      onIrACalificaciones={irACalificaciones}
      onIrAConducta={() => setVista('conducta')}
      onIrAMisHijos={volverAMisHijos}
      usuario={sesion}
      vistaActiva={vista}
    >
      {vista === 'conducta' ? (
        <ConsultaConducta
          alumnoInicialId={estudianteSeleccionado?.id ?? null}
          onSesionExpirada={invalidarSesion}
        />
      ) : vista === 'kardex' ? (
        <VerKardex alumnoId={estudianteSeleccionado?.id ?? 0} onVolver={() => setVista('alumnos')} onSesionExpirada={invalidarSesion} />
      ) : vista === 'calificaciones' ? (
        <ConsultaCalificaciones
          alumnoInicialId={estudianteSeleccionado?.id ?? null}
          onSesionExpirada={invalidarSesion}
            onVerKardex={irAKardex}
        />
      ) : estudianteSeleccionado ? (
        <InformacionAlumno
          alumnoId={estudianteSeleccionado.id}
          onVolver={volverAMisHijos}
          onSesionExpirada={invalidarSesion}
        />
      ) : (
        <MisHijos
          autoSeleccionarUnico={autoSeleccionarUnico}
          onSeleccionarEstudiante={setEstudianteSeleccionado}
          onSesionExpirada={invalidarSesion}
        />
      )}
    </PortalLayout>
  )
}

export default App