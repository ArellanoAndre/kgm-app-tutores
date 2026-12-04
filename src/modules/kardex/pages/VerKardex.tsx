import { useEffect, useRef, useState } from 'react'
import { ErrorApi } from '../../auth/authServicio'
import { descargarBoleta, obtenerKardex } from '../services/kardexServicio'
import type { Kardex } from '../types'
import TablaCicloKardex from '../components/TablaCicloKardex'
import '../styles/kardex.css'

export default function VerKardex({ alumnoId, onVolver, onSesionExpirada }: { alumnoId: number; onVolver: () => void; onSesionExpirada: () => void }) {
  const [kardex, setKardex] = useState<Kardex | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const origen = useRef<HTMLButtonElement | null>(null)
  useEffect(() => { let vigente = true; obtenerKardex(alumnoId).then((valor) => vigente && setKardex(valor)).catch((e: unknown) => { if (e instanceof ErrorApi && e.status === 401) onSesionExpirada(); if (vigente) setError(e instanceof ErrorApi && e.status === 403 ? 'No tienes permiso para consultar este historial' : e instanceof Error ? e.message : 'No fue posible obtener el historial académico.') }).finally(() => vigente && setCargando(false)); return () => { vigente = false } }, [alumnoId, onSesionExpirada])
  function volver() { onVolver(); requestAnimationFrame(() => origen.current?.focus()) }
  function reintentar() { setError(''); setCargando(true); obtenerKardex(alumnoId).then(setKardex).catch((e: unknown) => setError(e instanceof Error ? e.message : 'No fue posible obtener el historial académico.')).finally(() => setCargando(false)) }
  async function descargar() { const blob = await descargarBoleta(alumnoId); const url = URL.createObjectURL(blob); const enlace = document.createElement('a'); enlace.href = url; enlace.download = 'boleta.pdf'; enlace.click(); URL.revokeObjectURL(url) }
  if (cargando) return <p aria-live="polite" className="kardex-feedback">Cargando historial académico…</p>
  if (error) return <section className="kardex-feedback" role="alert"><p>{error}</p><button type="button" onClick={reintentar}>Reintentar</button><button type="button" onClick={volver}>Volver</button></section>
  if (!kardex || kardex.ciclos.length === 0) return <section className="kardex-feedback"><p>Este alumno aún no tiene historial académico</p><button type="button" onClick={volver}>Volver</button></section>
  return <main className="kardex"><header><div><h1>Kardex académico</h1><p>{kardex.alumno.nombre} · Matrícula {kardex.alumno.matricula}</p></div><button type="button" onClick={() => void descargar()}>Descargar boleta</button></header><div className="kardex-ciclos">{[...kardex.ciclos].sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio)).map((ciclo) => <TablaCicloKardex ciclo={ciclo} key={ciclo.id} />)}</div><button ref={origen} type="button" onClick={volver}>Volver</button></main>
}