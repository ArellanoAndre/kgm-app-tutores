import { useState } from 'react'
import PortalLayout from './components/layout/PortalLayout'
import InformacionAlumno from './modules/alumnos/pages/InformacionAlumno'
import MisHijos from './modules/alumnos/pages/MisHijos'
import type { EstudianteVinculado } from './modules/alumnos/data/alumnoMock'

function App() {
  const [estudianteSeleccionado, setEstudianteSeleccionado] =
    useState<EstudianteVinculado | null>(null)

  return (
    <PortalLayout onIrAMisHijos={() => setEstudianteSeleccionado(null)}>
      {estudianteSeleccionado ? (
        <InformacionAlumno
          alumno={estudianteSeleccionado}
          onVolver={() => setEstudianteSeleccionado(null)}
        />
      ) : (
        <MisHijos onSeleccionarEstudiante={setEstudianteSeleccionado} />
      )}
    </PortalLayout>
  )
}

export default App