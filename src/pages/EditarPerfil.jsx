import { useContext, useState } from 'react' // Importa hooks para contexto y formulario.
import { NavLink, useNavigate } from 'react-router-dom' // Importa enlaces y navegación.
import Swal from 'sweetalert2' // Importa las alertas de la aplicación.
import Contexto from '../context/Contexto.jsx' // Importa el estado global de sesión.

function EditarPerfil() { // Define el formulario para editar el perfil.
  const navegar = useNavigate() // Prepara la navegación después de guardar.
  const { usuario, login, cerrar_sesion } = useContext(Contexto) // Obtiene el usuario y las acciones de sesión.
  const fechaMaxima = new Date() // Obtiene la fecha actual.
  fechaMaxima.setFullYear(fechaMaxima.getFullYear() - 10) // Calcula el límite de diez años.
  const fechaMaxima10Anios = `${fechaMaxima.getFullYear()}-${String(fechaMaxima.getMonth() + 1).padStart(2, '0')}-${String(fechaMaxima.getDate()).padStart(2, '0')}` // Formatea el límite como YYYY-MM-DD.
  const [formulario, setFormulario] = useState({ // Carga los datos actuales en el formulario.
    nombre: usuario.nombre,
    apellido: usuario.apellido,
    correoOTelefono: usuario.correoOTelefono,
    fechaNacimiento: usuario.fechaNacimiento,
    genero: usuario.genero,
    contrasena: '',
  })
  const [error, setError] = useState('') // Guarda el mensaje de validación.
  const [guardando, setGuardando] = useState(false) // Indica si se está guardando el perfil.

  function actualizarCampo(evento) { // Actualiza el campo que cambió.
    setFormulario((datosActuales) => ({ // Conserva los demás valores del formulario.
      ...datosActuales,
      [evento.target.name]: evento.target.value, // Guarda el nuevo valor del campo.
    }))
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

  async function guardarCambios(evento) { // Valida y envía los cambios del perfil.
    evento.preventDefault() // Evita que el formulario recargue la página.
    setError('') // Limpia mensajes anteriores.

    const { nombre, apellido, correoOTelefono, fechaNacimiento, genero, contrasena } = formulario // Obtiene los datos del formulario.
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoOTelefono) // Comprueba el formato del correo.
    const digitos = correoOTelefono.replace(/\D/g, '') // Obtiene solo los dígitos del contacto.
    const telefonoValido =
      /^\+?[\d\s()-]+$/.test(correoOTelefono) && // Comprueba los caracteres permitidos del teléfono.
      digitos.length >= 7 && // Exige al menos siete dígitos.
      digitos.length <= 15 // Limita el teléfono a quince dígitos.
    const fechaIngresada = new Date(`${fechaNacimiento}T00:00:00`) // Convierte la fecha para validarla.

    if (!nombre.trim() || !apellido.trim() || !correoOTelefono.trim() || !fechaNacimiento || !genero) { // Comprueba los campos obligatorios.
      setError('Completa todos los campos.') // Informa que faltan datos.
      return // Detiene el guardado.
    }

    if (!correoValido && !telefonoValido) { // Comprueba el formato del contacto.
      setError('Escribe un correo electrónico o teléfono válido.') // Muestra el error de formato.
      return // Detiene el guardado.
    }

    if (Number.isNaN(fechaIngresada.getTime())) { // Comprueba que la fecha exista.
      setError('La fecha de nacimiento no es válida.') // Muestra el error de fecha.
      return // Detiene el guardado.
    }

    if (fechaNacimiento > fechaMaxima10Anios) { // Comprueba que la persona tenga al menos diez años.
      setError('Debes tener al menos 10 años.') // Muestra el requisito de edad.
      return // Detiene el guardado.
    }

    if (contrasena && contrasena.length < 8) { // Comprueba la nueva contraseña si se escribió.
      setError('La contraseña debe tener al menos 8 caracteres.') // Muestra el requisito de contraseña.
      return // Detiene el guardado.
    }

    setGuardando(true) // Deshabilita el botón mientras se guarda.

    try { // Envía los cambios al servidor.
      const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/usuarios/${usuario.id}`, {
        method: 'PUT', // Envía una solicitud de actualización.
        headers: { 'Content-Type': 'application/json' }, // Indica que el cuerpo está en JSON.
        body: JSON.stringify(formulario), // Envía los datos del perfil.
      })
      const usuarioActualizado = await respuesta.json() // Lee la respuesta del servidor.

      if (!respuesta.ok) { // Comprueba si el servidor rechazó los cambios.
        setError(usuarioActualizado.error || 'No se pudieron guardar los cambios.') // Muestra el error recibido.
        return // Detiene el flujo de éxito.
      }

      login(usuarioActualizado) // Actualiza el usuario en el contexto global.
      await Swal.fire({ // Confirma que el perfil fue actualizado.
        icon: 'success', // Indica que el guardado fue correcto.
        title: 'Perfil actualizado', // Muestra el título de confirmación.
        text: 'Tus datos se guardaron correctamente.', // Informa el resultado.
      })
      navegar(`/usuario/${usuarioActualizado.rutaNombre}`, { replace: true }) // Abre el perfil actualizado.
    } catch (errorActualizacion) { // Maneja fallos al comunicarse con el servidor.
      setError(errorActualizacion.message) // Muestra el motivo del fallo.
    } finally { // Ejecuta acciones al terminar la petición.
      setGuardando(false) // Habilita nuevamente el botón.
    }
  }

  return ( // Muestra la barra de navegación y el formulario.
    <>
      <nav className="top-navbar" aria-label="Navegación"> {/* Muestra la marca y las acciones de usuario. */}
        <NavLink className="fastnota-brand" to="/home" aria-label="FastNota, inicio">
          <svg viewBox="0 0 32 32" aria-hidden="true"> {/* Dibuja el ícono de nota. */}
            <path d="M7 3h13l6 6v20H7z" />
            <path d="M20 3v7h6M11 16h11M11 21h11M11 26h7" />
          </svg>
          FastNota
        </NavLink>
        <div className="top-navbar-user-controls"> {/* Agrupa los enlaces de navegación. */}
          <NavLink className="btn btn-outline-light" to="/home">Home</NavLink>
          <NavLink className="btn btn-outline-light" to={`/usuario/${usuario.rutaNombre}`}>Mi Perfil</NavLink>
          <button className="btn btn-outline-light" type="button" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </nav>

      <main className="notas-container"> {/* Contiene los campos del perfil. */}
        <h1>Editar datos</h1>
        <form className="form perfil-formulario" onSubmit={guardarCambios}> {/* Envía el formulario de perfil. */}
          <label className="field">
            Nombre
            <input className="form-control" name="nombre" type="text" value={formulario.nombre} onChange={actualizarCampo} required />
          </label>
          <label className="field">
            Apellido
            <input className="form-control" name="apellido" type="text" value={formulario.apellido} onChange={actualizarCampo} required />
          </label>
          <label className="field">
            Correo electrónico o teléfono
            <input className="form-control" name="correoOTelefono" type="text" value={formulario.correoOTelefono} onChange={actualizarCampo} required />
          </label>
          <label className="field">
            Fecha de nacimiento
            <input className="form-control" name="fechaNacimiento" type="date" value={formulario.fechaNacimiento} onChange={actualizarCampo} required />
          </label>
          <label className="field">
            Género
            <select className="form-select" name="genero" value={formulario.genero} onChange={actualizarCampo} required>
              <option value="mujer">Mujer</option>
              <option value="hombre">Hombre</option>
              <option value="otro">Otro</option>
            </select>
          </label>
          <label className="field">
            Nueva contraseña (opcional)
            <input className="form-control" name="contrasena" type="password" value={formulario.contrasena} onChange={actualizarCampo} minLength={8} autoComplete="new-password" />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>} {/* Muestra el error del formulario. */}
          <div className="form-actions"> {/* Alinea guardar y cancelar con el mismo ancho. */}
            <button className="button button-primary" type="submit" disabled={guardando}>Guardar cambios</button>
            <NavLink className="button button-secondary" to={`/usuario/${usuario.rutaNombre}`}>Cancelar</NavLink>
          </div>
        </form>
      </main>
    </>
  )
}

export default EditarPerfil // Exporta el formulario de perfil.
