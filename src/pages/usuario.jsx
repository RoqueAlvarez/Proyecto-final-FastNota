import { useContext, useEffect, useState } from 'react'
import { Navigate, NavLink, useNavigate, useParams } from 'react-router-dom'
import Swal from 'sweetalert2'
import Contexto from '../context/Contexto.jsx'

function renderizarTextoConEnlaces(texto) {
  return String(texto || '').split(/(https?:\/\/[^\s]+)/g).map((parte, indice) =>
    /^https?:\/\//.test(parte) ? (
      <a
        href={parte}
        target="_blank"
        rel="noopener noreferrer"
        className="nota-link"
        key={`${indice}-${parte}`}
      >
        {parte}
      </a>
    ) : (
      parte
    )
  )
}

function Usuario() {
  const { nombre } = useParams()
  const navegar = useNavigate()
  const { usuario, cerrar_sesion } = useContext(Contexto)
  const [notas, setNotas] = useState([])
  const usuarioId = usuario?.id
  const rutaNombre = usuario?.rutaNombre

  useEffect(() => {
    if (!usuarioId || nombre !== rutaNombre) {
      return
    }

    let activo = true

    async function cargarNotas() {
      try {
        const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/notas/${usuarioId}`)
        const datos = await respuesta.json()

        if (!respuesta.ok) {
          throw new Error(datos.error || 'No se pudieron cargar las notas.')
        }

        if (activo) {
          setNotas(datos.filter((nota) => nota.completada === true))
        }
      } catch (error) {
        if (activo) {
          await Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.message,
          })
        }
      }
    }

    cargarNotas()
    return () => {
      activo = false
    }
  }, [nombre, rutaNombre, usuarioId])

  async function moverAHome(id) {
    try {
      const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/notas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completada: false }),
      })
      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(datos.error || 'No se pudo mover la nota.')
      }

      setNotas((notasActuales) => notasActuales.filter((nota) => nota.id !== id))
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message,
      })
    }
  }

  async function eliminarNota(id) {
    const resultado = await Swal.fire({
      title: '¿Eliminar nota?',
      text: 'Esta acción no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    })

    if (!resultado.isConfirmed) {
      return
    }

    try {
      const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/notas/${id}`, {
        method: 'DELETE',
      })
      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(datos.error || 'No se pudo eliminar la nota.')
      }

      setNotas((notasActuales) => notasActuales.filter((nota) => nota.id !== id))
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message,
      })
    }
  }

  function cerrarSesion() {
    cerrar_sesion()
    Swal.fire({
      icon: 'info',
      title: 'Sesión cerrada',
      text: 'Has cerrado sesión correctamente',
    })
    navegar('/login', { replace: true, state: null })
  }

  if (!usuario || nombre !== usuario.rutaNombre) {
    return (
      <Navigate
        to="/error"
        replace
        state={{ mensaje: 'Este perfil no se encuentra disponible o no existe.' }}
      />
    )
  }

  return (
    <>
      <nav className="top-navbar" aria-label="Navegación">
        <NavLink className="fastnota-brand" to="/home" aria-label="FastNota, inicio">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M7 3h13l6 6v20H7z" />
            <path d="M20 3v7h6M11 16h11M11 21h11M11 26h7" />
          </svg>
          FastNota
        </NavLink>
        <div className="top-navbar-user-controls">
          <NavLink className="btn btn-outline-light" to="/home">Home</NavLink>
          <NavLink className="btn btn-outline-light" to="/editar-perfil">Editar datos</NavLink>
          <button className="btn btn-outline-light" type="button" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </nav>

      <main className="notas-container">
        <h1 className="profile-heading">
          <span className="user-avatar profile-avatar" aria-hidden="true">
            {(usuario.nombre?.[0] || '')}{(usuario.apellido?.[0] || '')}
          </span>
          Perfil de {usuario.nombre} {usuario.apellido}
        </h1>
        <p className="subtitulo">Notas terminadas</p>
        {notas.length === 0 ? (
          <p>No tienes notas terminadas.</p>
        ) : (
          <div className="notas-grid">
            {notas.map((nota) => (
              <div className="nota-cuadrito" key={nota.id}>
                <div className="nota-contenido">
                  <h2>{nota.titulo}</h2>
                  {nota.descripcion && (
                    <p className="nota-descripcion">{renderizarTextoConEnlaces(nota.descripcion)}</p>
                  )}
                  <small>{nota.fecha}</small>
                </div>
                <div className="nota-acciones">
                  <button className="button button-secondary" type="button" onClick={() => moverAHome(nota.id)}>
                    Mover a Home
                  </button>
                  <button className="button button-danger" type="button" onClick={() => eliminarNota(nota.id)}>
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  )
}

export default Usuario