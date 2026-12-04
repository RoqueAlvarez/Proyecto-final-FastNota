import { useContext, useEffect, useState } from 'react' // Importa hooks para contexto, efectos y estado.
import { Navigate, NavLink, useNavigate, useParams } from 'react-router-dom' // Importa navegación y parámetros de ruta.
import Swal from 'sweetalert2' // Importa las alertas de la aplicación.
import Contexto from '../context/Contexto.jsx' // Importa el estado global de sesión.

function renderizarTextoConEnlaces(texto) { // Convierte enlaces escritos en texto en enlaces clicables.
  return String(texto || '').split(/(https?:\/\/[^\s]+)/g).map((parte, indice) => // Separa el texto por direcciones web.
    /^https?:\/\//.test(parte) ? ( // Comprueba si la parte actual es un enlace.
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

function Usuario() { // Define el perfil con las notas terminadas.
  const { nombre } = useParams() // Lee el nombre de perfil solicitado en la ruta.
  const navegar = useNavigate() // Prepara la navegación al cerrar sesión.
  const { usuario, cerrar_sesion } = useContext(Contexto) // Obtiene el usuario y la acción para cerrar sesión.
  const [notas, setNotas] = useState([]) // Guarda las notas terminadas.
  const usuarioId = usuario?.id // Obtiene el identificador del usuario activo.
  const rutaNombre = usuario?.rutaNombre // Obtiene la ruta actual del usuario.

  useEffect(() => { // Carga notas cuando el usuario y la ruta son válidos.
    if (!usuarioId || nombre !== rutaNombre) { // Comprueba que coincidan usuario y ruta.
      return // Evita cargar datos para un perfil inválido.
    }

    let activo = true // Indica si el componente sigue montado.

    async function cargarNotas() { // Solicita las notas al servidor.
      try { // Maneja la petición y la respuesta.
        const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/notas/${usuarioId}`) // Solicita las notas del usuario.
        const datos = await respuesta.json() // Lee la lista o el mensaje de error.

        if (!respuesta.ok) { // Comprueba si la petición falló.
          throw new Error(datos.error || 'No se pudieron cargar las notas.') // Informa el error recibido.
        }

        if (activo) { // Evita actualizar estado si la vista ya se desmontó.
          setNotas(datos.filter((nota) => nota.completada === true)) // Guarda solo las notas terminadas.
        }
      } catch (error) { // Maneja errores de red o del servidor.
        if (activo) { // Muestra el aviso solo mientras la vista siga activa.
          await Swal.fire({ // Informa que no se cargaron las notas.
            icon: 'error', // Indica que ocurrió un error.
            title: 'Error', // Muestra el título del aviso.
            text: error.message, // Muestra el detalle del error.
          })
        }
      }
    }

    cargarNotas() // Inicia la carga de notas.
    return () => { // Limpia la marca al desmontar la vista.
      activo = false // Evita actualizaciones después del desmontaje.
    }
  }, [nombre, rutaNombre, usuarioId]) // Repite la carga si cambia la ruta o el usuario.

  async function moverAHome(id) { // Devuelve una nota terminada a la lista pendiente.
    try { // Envía el cambio al servidor.
      const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/notas/${id}`, {
        method: 'PUT', // Envía una solicitud para actualizar la nota.
        headers: { 'Content-Type': 'application/json' }, // Indica que el cuerpo está en JSON.
        body: JSON.stringify({ completada: false }), // Marca la nota como pendiente.
      })
      const datos = await respuesta.json() // Lee la respuesta del servidor.

      if (!respuesta.ok) { // Comprueba si el servidor rechazó el cambio.
        throw new Error(datos.error || 'No se pudo mover la nota.') // Informa el error recibido.
      }

      setNotas((notasActuales) => notasActuales.filter((nota) => nota.id !== id)) // Quita la nota de terminadas.
    } catch (error) { // Maneja errores de red o del servidor.
      await Swal.fire({ // Informa que no se pudo mover la nota.
        icon: 'error', // Indica que ocurrió un error.
        title: 'Error', // Muestra el título del aviso.
        text: error.message, // Muestra el detalle del error.
      })
    }
  }

  async function eliminarNota(id) { // Solicita confirmación antes de eliminar una nota.
    const resultado = await Swal.fire({ // Configura el aviso de confirmación.
      title: '¿Eliminar nota?', // Pregunta si se debe eliminar la nota.
      text: 'Esta acción no se puede deshacer.', // Informa que la acción es permanente.
      icon: 'warning', // Indica que la acción requiere cuidado.
      showCancelButton: true, // Permite cancelar la eliminación.
      confirmButtonText: 'Sí, eliminar', // Define el texto del botón de confirmación.
      cancelButtonText: 'Cancelar', // Define el texto del botón para cancelar.
    })

    if (!resultado.isConfirmed) { // Comprueba si se canceló la confirmación.
      return // Conserva la nota.
    }

    try { // Envía la solicitud de eliminación.
      const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/notas/${id}`, {
        method: 'DELETE', // Solicita eliminar la nota.
      })
      const datos = await respuesta.json() // Lee la respuesta del servidor.

      if (!respuesta.ok) { // Comprueba si el servidor rechazó la eliminación.  
        throw new Error(datos.error || 'No se pudo eliminar la nota.') // Informa el error recibido.
      }

      setNotas((notasActuales) => notasActuales.filter((nota) => nota.id !== id)) // Quita la nota eliminada de la vista.
    } catch (error) { // Maneja errores de red o del servidor.
      await Swal.fire({ // Informa que no se pudo eliminar la nota.
        icon: 'error', // Indica que ocurrió un error.
        title: 'Error', // Muestra el título del aviso.
        text: error.message, // Muestra el detalle del error.
      })
    }
  }

  function cerrarSesion() { // Cierra la sesión activa.
    cerrar_sesion() // Limpia el usuario del contexto.
    Swal.fire({ // Informa que la sesión terminó.
      icon: 'info', // Indica una notificación informativa.
      title: 'Sesión cerrada', // Muestra el título del aviso.
      text: 'Has cerrado sesión correctamente', // Confirma el cierre de sesión.
    })
    navegar('/login', { replace: true, state: null }) // Regresa al formulario de acceso.
  }

  if (!usuario || nombre !== usuario.rutaNombre) { // Comprueba que la ruta pertenezca al usuario activo.
    return ( // Redirige a la página de error si el perfil no coincide.
      <Navigate
        to="/error"
        replace
        state={{ mensaje: 'Este perfil no se encuentra disponible o no existe.' }}
      />
    )
  }

  return ( // Muestra la barra de navegación y las notas terminadas.
    <>
      <nav className="top-navbar" aria-label="Navegación"> {/* Muestra la marca y las acciones del usuario. */}
        <NavLink className="fastnota-brand" to="/home" aria-label="FastNota, inicio">
          <svg viewBox="0 0 32 32" aria-hidden="true"> {/* Dibuja el ícono de nota. */}
            <path d="M7 3h13l6 6v20H7z" />
            <path d="M20 3v7h6M11 16h11M11 21h11M11 26h7" />
          </svg>
          FastNota
        </NavLink>
        <div className="top-navbar-user-controls"> {/* Agrupa los enlaces de navegación. */}
          <NavLink className="btn btn-outline-light" to="/home">Home</NavLink>
          <NavLink className="btn btn-outline-light" to="/editar-perfil">Editar datos</NavLink>
          <button className="btn btn-outline-light" type="button" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </nav>

      <main className="notas-container"> {/* Contiene el perfil y las notas terminadas. */}
        <h1 className="profile-heading">
          <span className="user-avatar profile-avatar" aria-hidden="true">
            {(usuario.nombre?.[0] || '')}{(usuario.apellido?.[0] || '')}
          </span>
          Perfil de {usuario.nombre} {usuario.apellido}
        </h1>
        <p className="subtitulo">Notas terminadas</p>
        {notas.length === 0 ? ( // Comprueba si hay notas terminadas.
          <p>No tienes notas terminadas.</p>
        ) : (
          <div className="notas-grid"> {/* Presenta las notas terminadas en una cuadrícula. */}
            {notas.map((nota) => ( // Crea una tarjeta por cada nota terminada.
              <div className="nota-cuadrito" key={nota.id}>
                <div className="nota-contenido"> {/* Muestra el contenido de la nota. */}
                  <h2>{nota.titulo}</h2>
                  {nota.descripcion && (
                    <p className="nota-descripcion">{renderizarTextoConEnlaces(nota.descripcion)}</p>
                  )}
                  <small>{nota.fecha}</small>
                </div>
                <div className="nota-acciones"> {/* Muestra las acciones disponibles para la nota. */}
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

export default Usuario // Exporta el perfil y las notas terminadas.
