const API_URL =
  import.meta.env.VITE_API_URL?.trim().replace(/\/$/, '') ||
  'http://localhost:3000'
const CABECERA_PORTAL = { 'X-KGM-Portal': 'tutores' }

export type RolUsuario = 'ADMINISTRADOR' | 'DOCENTE' | 'TUTOR'

export interface SesionUsuario {
  id: number
  escuelaId: number
  email: string
  rol: RolUsuario
  nombre: string
  foto: string | null
}

interface RespuestaSesion {
  accessToken: string
  usuario: SesionUsuario
}

export class ErrorApi extends Error {
  readonly status: number

  constructor(
    message: string,
    status: number,
  ) {
    super(message)
    this.name = 'ErrorApi'
    this.status = status
  }
}

let tokenAcceso: string | null = null

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null
}

function esRolUsuario(valor: string): valor is RolUsuario {
  return valor === 'ADMINISTRADOR' || valor === 'DOCENTE' || valor === 'TUTOR'
}

function leerSesion(valor: unknown): RespuestaSesion {
  if (!esRegistro(valor) || !esRegistro(valor.usuario)) {
    throw new ErrorApi('La API devolvió una respuesta de sesión inválida.', 0)
  }

  const usuario = valor.usuario
  if (
    typeof valor.accessToken !== 'string' ||
    typeof usuario.id !== 'number' ||
    typeof usuario.escuelaId !== 'number' ||
    typeof usuario.email !== 'string' ||
    typeof usuario.nombre !== 'string' ||
    typeof usuario.rol !== 'string' ||
    !esRolUsuario(usuario.rol) ||
    (usuario.foto !== null && typeof usuario.foto !== 'string')
  ) {
    throw new ErrorApi('La API devolvió una respuesta de sesión incompleta.', 0)
  }

  const foto =
    typeof usuario.foto === 'string'
      ? usuario.foto.startsWith('http')
        ? usuario.foto
        : `${API_URL}${usuario.foto.startsWith('/') ? '' : '/'}${usuario.foto}`
      : null

  return {
    accessToken: valor.accessToken,
    usuario: {
      id: usuario.id,
      escuelaId: usuario.escuelaId,
      email: usuario.email,
      rol: usuario.rol,
      nombre: usuario.nombre,
      foto,
    },
  }
}

async function errorDesdeRespuesta(response: Response): Promise<ErrorApi> {
  let message = `Error HTTP ${response.status}.`
  try {
    const body: unknown = await response.json()
    if (esRegistro(body)) {
      const bodyMessage = body.message
      if (typeof bodyMessage === 'string') {
        message = bodyMessage
      } else if (
        Array.isArray(bodyMessage) &&
        bodyMessage.every((item) => typeof item === 'string')
      ) {
        message = bodyMessage.join(' ')
      }
    }
  } catch {
    message = `Error HTTP ${response.status}: la API no devolvió un mensaje válido.`
  }
  return new ErrorApi(message, response.status)
}

async function leerRespuestaSesion(
  response: Response,
): Promise<RespuestaSesion> {
  if (!response.ok) throw await errorDesdeRespuesta(response)
  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new ErrorApi('La API devolvió una respuesta de sesión inválida.', 0)
  }
  return leerSesion(body)
}

async function fetchApi(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  try {
    return await fetch(input, init)
  } catch {
    throw new ErrorApi(
      'No fue posible conectar con la API. Comprueba que esté disponible.',
      0,
    )
  }
}

function aplicarSesion(respuesta: RespuestaSesion): SesionUsuario {
  tokenAcceso = respuesta.accessToken
  return respuesta.usuario
}

function limpiarToken(): void {
  tokenAcceso = null
}

async function renovarSesion(): Promise<SesionUsuario> {
  const response = await fetchApi(`${API_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
    headers: CABECERA_PORTAL,
  })
  const respuesta = await leerRespuestaSesion(response)
  return aplicarSesion(respuesta)
}

export async function restaurarSesionUsuario(): Promise<SesionUsuario | null> {
  try {
    return await renovarSesion()
  } catch (error: unknown) {
    limpiarToken()
    if (error instanceof ErrorApi && error.status === 401) return null
    throw error
  }
}

export async function iniciarSesionUsuario(
  email: string,
  password: string,
): Promise<SesionUsuario> {
  const response = await fetchApi(`${API_URL}/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...CABECERA_PORTAL,
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  })
  return aplicarSesion(await leerRespuestaSesion(response))
}

export async function cerrarSesionUsuario(): Promise<void> {
  const response = await fetchApi(`${API_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
    headers: CABECERA_PORTAL,
  })
  if (!response.ok && response.status !== 401) {
    throw await errorDesdeRespuesta(response)
  }
  limpiarToken()
}

export async function solicitarApi<T>(
  ruta: string,
  init: RequestInit = {},
): Promise<T> {
  if (!tokenAcceso) await renovarSesion()
  if (!tokenAcceso) {
    throw new ErrorApi('La sesión expiró. Inicia sesión de nuevo.', 401)
  }

  const ejecutar = (token: string) => {
    const headers = new Headers(init.headers)
    headers.set('Authorization', `Bearer ${token}`)
    return fetchApi(`${API_URL}${ruta}`, {
      ...init,
      credentials: 'include',
      headers,
    })
  }

  let response = await ejecutar(tokenAcceso)
  if (response.status === 401) {
    try {
      await renovarSesion()
    } catch (error: unknown) {
      limpiarToken()
      throw error
    }
    if (!tokenAcceso) {
      throw new ErrorApi('La sesión expiró. Inicia sesión de nuevo.', 401)
    }
    response = await ejecutar(tokenAcceso)
  }

  if (response.status === 401) {
    limpiarToken()
    throw await errorDesdeRespuesta(response)
  }
  if (!response.ok) throw await errorDesdeRespuesta(response)
  return (await response.json()) as T
}
