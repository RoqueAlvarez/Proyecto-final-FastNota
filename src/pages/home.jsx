import { useContext, useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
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

function Inicio() {
  const navegar = useNavigate()
  const { usuario, cerrar_sesion } = useContext(Contexto)
  const [notas, setNotas] = useState([])

  useEffect(() => {
    let activo = true

    async function cargarNotas() {
      try {
        const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/notas/${usuario.id}`)
        const datos = await respuesta.json()

        if (!respuesta.ok) {
          throw new Error(datos.error || 'No se pudieron cargar las notas.')
        }

        if (activo) {
          setNotas(datos.filter((nota) => nota.completada === false))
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
  }, [usuario.id])

  async function agregarNota() {
    const resultado = await Swal.fire({
      title: 'Nueva nota',
      html: `
        <input id="swal-titulo" class="swal2-input" placeholder="Título de la nota">
        <textarea id="swal-descripcion" class="swal2-textarea" placeholder="Escribe tu nota o pega un enlace..." style="resize: none;"></textarea>
      `,
      showCancelButton: true,
      confirmButtonText: 'Guardar nota',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        const popup = Swal.getPopup()
        const titulo = popup.querySelector('#swal-titulo').value.trim()
        const descripcion = popup.querySelector('#swal-descripcion').value.trim()

        if (!titulo) {
          Swal.showValidationMessage('El título es obligatorio')
          return false
        }

        return { titulo, descripcion }
      },
    })

    if (!resultado.isConfirmed) {
      return
    }

    try {
      const respuesta = await fetch('https://proyecto-final-fastnota.onrender.com/api/notas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuarioId: usuario.id,
          titulo: resultado.value.titulo,
          descripcion: resultado.value.descripcion,
        }),
      })
      const notaCreada = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(notaCreada.error || 'No se pudo agregar la nota.')
      }

      setNotas((notasActuales) => [...notasActuales, notaCreada])
      await Swal.fire({
        toast: true,
        position: 'bottom-end',
        icon: 'success',
        title: 'Nota agregada',
        timer: 1800,
        showConfirmButton: false,
      })
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message,
      })
    }
  }

  async function terminarNota(id) {
    try {
      const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/notas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completada: true }),
      })
      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(datos.error || 'No se pudo completar la nota.')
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

  async function editarNota(nota) {
    const resultado = await Swal.fire({
      title: 'Editar nota',
      html: `
        <input id="swal-titulo" class="swal2-input" placeholder="Título de la nota">
        <textarea id="swal-descripcion" class="swal2-textarea" placeholder="Escribe tu nota o pega un enlace..." style="resize: none;"></textarea>
      `,
      didOpen: () => {
        const popup = Swal.getPopup()
        popup.querySelector('#swal-titulo').value = nota.titulo
        popup.querySelector('#swal-descripcion').value = nota.descripcion || ''
      },
      showCancelButton: true,
      confirmButtonText: 'Guardar cambios',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        const popup = Swal.getPopup()
        const titulo = popup.querySelector('#swal-titulo').value.trim()
        const descripcion = popup.querySelector('#swal-descripcion').value.trim()

        if (!titulo) {
          Swal.showValidationMessage('El título es obligatorio')
          return false
        }

        return { titulo, descripcion }
      },
    })

    if (!resultado.isConfirmed) {
      return
    }

    try {
      const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/notas/${nota.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: resultado.value.titulo,
          descripcion: resultado.value.descripcion,
        }),
      })
      const notaActualizada = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(notaActualizada.error || 'No se pudo actualizar la nota.')
      }

      setNotas((notasActuales) =>
        notasActuales.map((elemento) => elemento.id === nota.id ? notaActualizada : elemento)
      )
      await Swal.fire({
        toast: true,
        position: 'bottom-end',
        icon: 'success',
        title: 'Nota actualizada',
        timer: 1800,
        showConfirmButton: false,
      })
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
          <NavLink className="user-link" to={`/usuario/${usuario.rutaNombre}`}>
            <span className="user-avatar" aria-hidden="true">
              {(usuario.nombre?.[0] || '')}{(usuario.apellido?.[0] || '')}
            </span>
            <span>{usuario.nombre}</span>
          </NavLink>
          <button className="btn btn-outline-light" type="button" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </nav>

      <main className="notas-container">
        <h1>TUS NOTAS</h1>
        <button className="button button-primary new-note-button" type="button" onClick={agregarNota}>
          + Nueva nota
        </button>

        {notas.length === 0 ? (
          <p>No tienes notas pendientes.</p>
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
                  <button className="button button-primary" type="button" onClick={() => terminarNota(nota.id)}>
                    Terminar
                  </button>
                  <button className="button button-secondary" type="button" onClick={() => editarNota(nota)}>
                    Editar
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

export default Inicio