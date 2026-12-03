import PortalLayout from './components/layout/PortalLayout'
import InformacionAlumno from './modules/alumnos/pages/InformacionAlumno'

function App() {
  return (
    <PortalLayout moduloActivo="informacion">
      <InformacionAlumno />
    </PortalLayout>
  )
}

export default App