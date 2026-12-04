import type { CicloKardex } from '../types'

export default function TablaCicloKardex({ ciclo }: { ciclo: CicloKardex }) {
  const periodos = [...new Set(ciclo.materias.flatMap((materia) => materia.calificaciones.map(({ periodo }) => periodo)))].sort((a, b) => a.localeCompare(b, 'es', { numeric: true }))
  return (
    <section className="kardex-ciclo" aria-labelledby={`kardex-ciclo-${ciclo.id}`}>
      <header><h2 id={`kardex-ciclo-${ciclo.id}`}>{ciclo.nombre}</h2><strong>Promedio general: {ciclo.promedioGeneral.toFixed(2)}</strong></header>
      <table>
        <caption>Materias y calificaciones del ciclo {ciclo.nombre}</caption>
        <thead><tr><th scope="col">Materia</th>{periodos.map((periodo) => <th scope="col" key={periodo}>Periodo {periodo}</th>)}<th scope="col">Promedio</th></tr></thead>
        <tbody>{ciclo.materias.map((materia) => <tr key={materia.id}>
          <th scope="row">{materia.nombre} <small>{materia.clave}</small></th>
          {periodos.map((periodo) => { const valor = materia.calificaciones.find((item) => item.periodo === periodo)?.valor; return <td className={valor !== undefined && valor < 6 ? 'kardex-bajo' : ''} key={`${materia.id}-${periodo}`}>{valor ?? '—'}{valor !== undefined && valor < 6 && <span className="sr-only"> reprobatoria</span>}</td> })}
          <td className={materia.promedio < 6 ? 'kardex-bajo' : ''}>{materia.promedio.toFixed(2)}{materia.promedio < 6 && <span className="sr-only"> reprobatoria</span>}</td>
        </tr>)}</tbody>
      </table>
    </section>
  )
}