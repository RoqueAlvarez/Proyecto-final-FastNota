import { useContext, useEffect, useState } from 'react' // Importa hooks para contexto, efectos y estado.
import { NavLink, useNavigate } from 'react-router-dom' // Importa enlaces y navegación.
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

function Inicio() { // Define la vista principal de notas pendientes.
  const navegar = useNavigate() // Prepara la navegación al cerrar sesión.
  const { usuario, cerrar_sesion } = useContext(Contexto) // Obtiene el usuario y la acción para cerrar sesión.
  const [notas, setNotas] = useState([]) // Guarda las notas pendientes.

  useEffect(() => { // Carga las notas cuando cambia el usuario activo.
    let activo = true // Indica si el componente sigue montado.

    async function cargarNotas() { // Solicita las notas al servidor.
      try { // Maneja la petición y la respuesta.
        const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/notas/${usuario.id}`) // Solicita las notas del usuario.
        const datos = await respuesta.json() // Lee la lista o el mensaje de error.

        if (!respuesta.ok) { // Comprueba si la petición falló.
          throw new Error(datos.error || 'No se pudieron cargar las notas.') // Informa el error recibido.
        }

        if (activo) { // Evita actualizar estado si la vista ya se desmontó.
          setNotas(datos.filter((nota) => nota.completada === false)) // Guarda solo las notas pendientes.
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
  }, [usuario.id]) // Repite la carga cuando cambia el identificador de usuario.

  async function agregarNota() { // Abre el formulario modal para crear una nota.
    const resultado = await Swal.fire({ // Configura el formulario de nueva nota.
      title: 'Nueva nota', // Muestra el título del modal.
      html: `
        <input id="swal-titulo" class="swal2-input" placeholder="Título de la nota">
        <textarea id="swal-descripcion" class="swal2-textarea" placeholder="Escribe tu nota o pega un enlace..." style="resize: none;"></textarea>
      `, // Agrega los campos del título y descripción.
      showCancelButton: true, // Permite cancelar la creación.
      confirmButtonText: 'Guardar nota', // Define el texto del botón para guardar.
      cancelButtonText: 'Cancelar', // Define el texto del botón para cancelar.
      preConfirm: () => { // Valida los campos antes de cerrar el modal.
        const popup = Swal.getPopup() // Obtiene el contenido del modal.
        const titulo = popup.querySelector('#swal-titulo').value.trim() // Lee y limpia el título.
        const descripcion = popup.querySelector('#swal-descripcion').value.trim() // Lee y limpia la descripción.

        if (!titulo) { // Comprueba que el título no esté vacío.
          Swal.showValidationMessage('El título es obligatorio') // Muestra el error junto al formulario.
          return false // Mantiene abierto el modal.
        }

        return { titulo, descripcion } // Devuelve los datos validados.
      },
    })

    if (!resultado.isConfirmed) { // Comprueba si se canceló el modal.
      return // No crea ninguna nota.
    }

    try { // Envía la nueva nota al servidor.
      const respuesta = await fetch('https://proyecto-final-fastnota.onrender.com/api/notas', {
        method: 'POST', // Envía una solicitud para crear la nota.
        headers: { 'Content-Type': 'application/json' }, // Indica que el cuerpo está en JSON.
        body: JSON.stringify({ // Envía los datos de la nueva nota.
          usuarioId: usuario.id, // Asocia la nota con el usuario activo.
          titulo: resultado.value.titulo, // Envía el título validado.
          descripcion: resultado.value.descripcion, // Envía la descripción.
        }),
      })
      const notaCreada = await respuesta.json() // Lee la nota creada o el mensaje de error.

      if (!respuesta.ok) { // Comprueba si el servidor rechazó la nota.
        throw new Error(notaCreada.error || 'No se pudo agregar la nota.') // Informa el error recibido.
      }

      setNotas((notasActuales) => [...notasActuales, notaCreada]) // Agrega la nota nueva a la cuadrícula.
      await Swal.fire({ // Muestra una confirmación breve.
        toast: true, // Presenta el aviso como notificación.
        position: 'bottom-end', // Coloca el aviso en la parte inferior derecha.
        icon: 'success', // Indica que la nota se agregó.
        title: 'Nota agregada', // Muestra el resultado de la operación.
        timer: 1800, // Oculta el aviso después de un momento.
        showConfirmButton: false, // Oculta el botón de confirmación.
      })
    } catch (error) { // Maneja errores de red o del servidor.
      await Swal.fire({ // Informa que no se pudo crear la nota.
        icon: 'error', // Indica que ocurrió un error.
        title: 'Error', // Muestra el título del aviso.
        text: error.message, // Muestra el detalle del error.
      })
    }
  }

  async function terminarNota(id) { // Marca una nota como terminada.
    try { // Envía el cambio al servidor.
      const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/notas/${id}`, {
        method: 'PUT', // Envía una solicitud para actualizar la nota.
        headers: { 'Content-Type': 'application/json' }, // Indica que el cuerpo está en JSON.
        body: JSON.stringify({ completada: true }), // Marca la nota como completada.
      })
      const datos = await respuesta.json() // Lee la respuesta del servidor.

      if (!respuesta.ok) { // Comprueba si el servidor rechazó el cambio.
        throw new Error(datos.error || 'No se pudo completar la nota.') // Informa el error recibido.
      }

      setNotas((notasActuales) => notasActuales.filter((nota) => nota.id !== id)) // Quita la nota de pendientes.
    } catch (error) { // Maneja errores de red o del servidor.
      await Swal.fire({ // Informa que no se pudo terminar la nota.
        icon: 'error', // Indica que ocurrió un error.
        title: 'Error', // Muestra el título del aviso.
        text: error.message, // Muestra el detalle del error.
      })
    }
  }

  async function editarNota(nota) { // Abre el modal para editar el contenido de una nota.
    const resultado = await Swal.fire({ // Configura el formulario de edición.
      title: 'Editar nota', // Muestra el título del modal.
      html: `
        <input id="swal-titulo" class="swal2-input" placeholder="Título de la nota">
        <textarea id="swal-descripcion" class="swal2-textarea" placeholder="Escribe tu nota o pega un enlace..." style="resize: none;"></textarea>
      `, // Agrega los campos del título y descripción.
      didOpen: () => { // Carga los datos existentes al abrir el modal.
        const popup = Swal.getPopup() // Obtiene el contenido del modal.
        popup.querySelector('#swal-titulo').value = nota.titulo // Precarga el título actual.
        popup.querySelector('#swal-descripcion').value = nota.descripcion || '' // Precarga la descripción actual.
      },
      showCancelButton: true, // Permite cancelar la edición.
      confirmButtonText: 'Guardar cambios', // Define el texto del botón para guardar.
      cancelButtonText: 'Cancelar', // Define el texto del botón para cancelar.
      preConfirm: () => { // Valida los campos antes de cerrar el modal.
        const popup = Swal.getPopup() // Obtiene el contenido del modal.
        const titulo = popup.querySelector('#swal-titulo').value.trim() // Lee y limpia el título.
        const descripcion = popup.querySelector('#swal-descripcion').value.trim() // Lee y limpia la descripción.

        if (!titulo) { // Comprueba que el título no esté vacío.
          Swal.showValidationMessage('El título es obligatorio') // Muestra el error junto al formulario.
          return false // Mantiene abierto el modal.
        }

        return { titulo, descripcion } // Devuelve los datos validados.
      },
    })

    if (!resultado.isConfirmed) { // Comprueba si se canceló el modal.
      return // No actualiza la nota.
    }

    try { // Envía los cambios al servidor.
      const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/notas/${nota.id}`, {
        method: 'PUT', // Envía una solicitud para actualizar la nota.
        headers: { 'Content-Type': 'application/json' }, // Indica que el cuerpo está en JSON.
        body: JSON.stringify({ // Envía el título y la descripción.
          titulo: resultado.value.titulo, // Envía el título validado.
          descripcion: resultado.value.descripcion, // Envía la descripción editada.
        }),
      })
      const notaActualizada = await respuesta.json() // Lee la nota actualizada o el mensaje de error.

      if (!respuesta.ok) { // Comprueba si el servidor rechazó los cambios.
        throw new Error(notaActualizada.error || 'No se pudo actualizar la nota.') // Informa el error recibido.
      }

      setNotas((notasActuales) => // Actualiza la nota correspondiente en la cuadrícula.
        notasActuales.map((elemento) => elemento.id === nota.id ? notaActualizada : elemento)
      )
      await Swal.fire({ // Muestra una confirmación breve.
        toast: true, // Presenta el aviso como notificación.
        position: 'bottom-end', // Coloca el aviso en la parte inferior derecha.
        icon: 'success', // Indica que la nota se actualizó.
        title: 'Nota actualizada', // Muestra el resultado de la operación.
        timer: 1800, // Oculta el aviso después de un momento.
        showConfirmButton: false, // Oculta el botón de confirmación.
      })
    } catch (error) { // Maneja errores de red o del servidor.
      await Swal.fire({ // Informa que no se pudieron guardar los cambios.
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

  return ( // Muestra la barra de navegación y las notas pendientes.
    <>
      <nav className="top-navbar" aria-label="Navegación"> {/* Muestra la marca y las acciones del usuario. */}
        <NavLink className="fastnota-brand" to="/home" aria-label="FastNota, inicio">
          <svg viewBox="0 0 32 32" aria-hidden="true"> {/* Dibuja el ícono de nota. */}
            <path d="M7 3h13l6 6v20H7z" />
            <path d="M20 3v7h6M11 16h11M11 21h11M11 26h7" />
          </svg>
          FastNota
        </NavLink>
        <div className="top-navbar-user-controls"> {/* Agrupa el perfil y el cierre de sesión. */}
          <NavLink className="user-link" to={`/usuario/${usuario.rutaNombre}`}>
            <span className="user-avatar" aria-hidden="true">
              {(usuario.nombre?.[0] || '')}{(usuario.apellido?.[0] || '')}
            </span>
            <span>{usuario.nombre}</span>
          </NavLink>
          <button className="btn btn-outline-light" type="button" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </nav>

      <main className="notas-container"> {/* Contiene el título y la cuadrícula de notas. */}
        <h1>TUS NOTAS</h1>
        <button className="button button-primary new-note-button" type="button" onClick={agregarNota}>
          + Nueva nota
        </button>

        {notas.length === 0 ? ( // Comprueba si existen notas pendientes.
          <p>No tienes notas pendientes.</p>
        ) : (
          <div className="notas-grid"> {/* Presenta las notas pendientes en una cuadrícula. */}
            {notas.map((nota) => ( // Crea una tarjeta por cada nota.
              <div className="nota-cuadrito" key={nota.id}>
                <div className="nota-contenido"> {/* Muestra el contenido de la nota. */}
                  <h2>{nota.titulo}</h2>
                  {nota.descripcion && (
                    <p className="nota-descripcion">{renderizarTextoConEnlaces(nota.descripcion)}</p>
                  )}
                  <small>{nota.fecha}</small>
                </div>
                <div className="nota-acciones"> {/* Muestra las acciones disponibles para la nota. */}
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

export default Inicio // Exporta la vista principal de notas.
