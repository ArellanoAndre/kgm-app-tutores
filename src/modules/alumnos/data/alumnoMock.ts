export interface CampoAlumno {
  etiqueta: string
  valor: string
}

export interface EstudianteVinculado {
  id: number
  nombre: string
  iniciales: string
  curp: string
  estado: 'Activo' | 'Inactivo'
  grado: string
  grupo: string
  ciclo: string
  docente: string
  ultimaActualizacion: string
  datosPersonales: CampoAlumno[]
  datosEscolares: CampoAlumno[]
  datosContacto: CampoAlumno[]
  tutoresVinculados: CampoAlumno[]
}

export const estudiantesVinculadosMock: EstudianteVinculado[] = [
  {
    id: 1,
    nombre: 'Ana García López',
    iniciales: 'AGL',
    curp: 'GALA160101MDFRPN07',
    estado: 'Activo',
    grado: '5° primaria',
    grupo: 'A',
    ciclo: '2026–2027',
    docente: 'Elena Cruz S.',
    ultimaActualizacion: 'hoy · 08:30',
    datosPersonales: [
      { etiqueta: 'Nombre completo', valor: 'Ana García López' },
      { etiqueta: 'CURP', valor: 'GALA160101MDFRPN07' },
      { etiqueta: 'Fecha de nacimiento', valor: '01/01/2016' },
      { etiqueta: 'Sexo', valor: 'Femenino' },
      { etiqueta: 'Nacionalidad', valor: 'Mexicana' },
      { etiqueta: 'Observaciones médicas', valor: 'Ninguna registrada' },
    ],
    datosEscolares: [
      { etiqueta: 'Grado', valor: '5° de primaria' },
      { etiqueta: 'Grupo', valor: 'A' },
      { etiqueta: 'Ciclo escolar', valor: '2026–2027' },
      { etiqueta: 'Docente titular', valor: 'Elena Cruz Sánchez' },
      { etiqueta: 'Turno', valor: 'Matutino' },
      { etiqueta: 'Última actualización académica', valor: '08/08/2026' },
    ],
    datosContacto: [
      { etiqueta: 'Correo compartido', valor: 'juan.garcia@example.test' },
      { etiqueta: 'Teléfono', valor: '55 1234 5678' },
      { etiqueta: 'Domicilio', valor: 'Calle de las Flores 18, Col. Centro' },
      { etiqueta: 'Código postal', valor: '11500' },
      { etiqueta: 'Municipio', valor: 'Ciudad de México' },
    ],
    tutoresVinculados: [
      { etiqueta: 'Padre', valor: 'Juan García' },
      { etiqueta: 'Madre', valor: 'María López' },
      { etiqueta: 'Otro tutor', valor: 'No registrado' },
      { etiqueta: 'Contacto principal', valor: 'Juan García' },
    ],
  },
  {
    id: 2,
    nombre: 'Mateo García López',
    iniciales: 'MGL',
    curp: 'GALM190101HDFRPT09',
    estado: 'Activo',
    grado: '2° primaria',
    grupo: 'B',
    ciclo: '2026–2027',
    docente: 'Laura Pérez',
    ultimaActualizacion: 'hoy · 08:30',
    datosPersonales: [
      { etiqueta: 'Nombre completo', valor: 'Mateo García López' },
      { etiqueta: 'CURP', valor: 'GALM190101HDFRPT09' },
      { etiqueta: 'Fecha de nacimiento', valor: '01/01/2019' },
      { etiqueta: 'Sexo', valor: 'Masculino' },
      { etiqueta: 'Nacionalidad', valor: 'Mexicana' },
      { etiqueta: 'Observaciones médicas', valor: 'Ninguna registrada' },
    ],
    datosEscolares: [
      { etiqueta: 'Grado', valor: '2° de primaria' },
      { etiqueta: 'Grupo', valor: 'B' },
      { etiqueta: 'Ciclo escolar', valor: '2026–2027' },
      { etiqueta: 'Docente titular', valor: 'Laura Pérez' },
      { etiqueta: 'Turno', valor: 'Matutino' },
      { etiqueta: 'Última actualización académica', valor: '08/08/2026' },
    ],
    datosContacto: [
      { etiqueta: 'Correo compartido', valor: 'juan.garcia@example.test' },
      { etiqueta: 'Teléfono', valor: '55 1234 5678' },
      { etiqueta: 'Domicilio', valor: 'Calle de las Flores 18, Col. Centro' },
      { etiqueta: 'Código postal', valor: '11500' },
      { etiqueta: 'Municipio', valor: 'Ciudad de México' },
    ],
    tutoresVinculados: [
      { etiqueta: 'Padre', valor: 'Juan García' },
      { etiqueta: 'Madre', valor: 'María López' },
      { etiqueta: 'Otro tutor', valor: 'No registrado' },
      { etiqueta: 'Contacto principal', valor: 'Juan García' },
    ],
  },
]
