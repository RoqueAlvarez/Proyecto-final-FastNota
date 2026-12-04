import { useState } from 'react' // Importa el hook para guardar el estado del formulario.
import { NavLink, useNavigate } from 'react-router-dom' // Importa enlaces y navegación.
import Swal from 'sweetalert2' // Importa las alertas de la aplicación.

function contactoValido(contacto) { // Comprueba el formato de correo o teléfono.
  const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto) // Verifica el formato del correo.
  const digitos = contacto.replace(/\D/g, '') // Obtiene solo los dígitos del contacto.
  const telefonoValido =
    /^\+?[\d\s()-]+$/.test(contacto) && // Comprueba los caracteres permitidos del teléfono.
    digitos.length >= 7 && // Exige al menos siete dígitos.
    digitos.length <= 15 // Limita el teléfono a quince dígitos.

  return correoValido || telefonoValido // Acepta un correo o teléfono válido.
}

function Registro() { // Define el formulario para crear una cuenta.
  const navegar = useNavigate() // Prepara la navegación después del registro.
  const [error, setError] = useState('') // Guarda el mensaje de validación.
  const [enviando, setEnviando] = useState(false) // Indica si la petición está en curso.
  const fechaMaxima = new Date() // Obtiene la fecha actual.
  fechaMaxima.setFullYear(fechaMaxima.getFullYear() - 10) // Calcula el límite de diez años.
  const fechaMaxima10Anios = `${fechaMaxima.getFullYear()}-${String(fechaMaxima.getMonth() + 1).padStart(2, '0')}-${String(fechaMaxima.getDate()).padStart(2, '0')}` // Formatea el límite como YYYY-MM-DD.

  async function registrarUsuario(evento) { // Valida y envía el formulario de registro.
    evento.preventDefault() // Evita que el formulario recargue la página.
    setError('') // Limpia mensajes anteriores.

    const formulario = new FormData(evento.currentTarget) // Lee los valores del formulario.
    const nombre = String(formulario.get('nombre') || '').trim() // Lee y limpia el nombre.
    const apellido = String(formulario.get('apellido') || '').trim() // Lee y limpia el apellido.
    const correoOTelefono = String(formulario.get('correoOTelefono') || '').trim() // Lee y limpia el contacto.
    const contrasena = String(formulario.get('contrasena') || '') // Lee la contraseña.
    const fechaNacimiento = String(formulario.get('fechaNacimiento') || '') // Lee la fecha de nacimiento.
    const genero = String(formulario.get('genero') || '') // Lee el género seleccionado.

    if (!nombre || !apellido || !correoOTelefono || !contrasena || !fechaNacimiento || !genero) { // Comprueba los campos obligatorios.
      setError('Completa todos los campos.') // Informa que faltan datos.
      return // Detiene el registro.
    }

    if (!contactoValido(correoOTelefono)) { // Verifica el formato del correo o teléfono.
      setError('Escribe un correo electrónico o teléfono válido.') // Muestra el error de formato.
      return // Detiene el registro.
    }

    if (contrasena.length < 8) { // Comprueba la longitud mínima de contraseña.
      setError('La contraseña debe tener al menos 8 caracteres.') // Muestra el requisito de contraseña.
      return // Detiene el registro.
    }

    const fechaIngresada = new Date(`${fechaNacimiento}T00:00:00`) // Convierte la fecha para validarla.
    if (Number.isNaN(fechaIngresada.getTime())) { // Comprueba que la fecha exista.
      setError('La fecha de nacimiento no es válida.') // Muestra el error de fecha.
      return // Detiene el registro.
    }

    if (fechaNacimiento > fechaMaxima10Anios) { // Comprueba que la persona tenga al menos diez años.
      setError('Debes tener al menos 10 años para registrarte.') // Muestra el requisito de edad.
      return // Detiene el registro.
    }

    setEnviando(true) // Deshabilita el botón durante la petición.

    try { // Envía los datos de registro al servidor.
      const respuesta = await fetch('https://proyecto-final-fastnota.onrender.com/api/registro', {
        method: 'POST', // Envía una solicitud para crear una cuenta.
        headers: { 'Content-Type': 'application/json' }, // Indica que el cuerpo está en JSON.
        body: JSON.stringify({ // Envía los datos de la cuenta.
          nombre,
          apellido,
          correoOTelefono,
          contrasena,
          fechaNacimiento,
          genero,
        }),
      })
      const datos = await respuesta.json() // Lee la respuesta del servidor.

      if (!respuesta.ok) { // Comprueba si el servidor rechazó el registro.
        setError(datos.error || 'No se pudo completar el registro.') // Muestra el error recibido.
        return // Detiene el flujo de éxito.
      }

      await Swal.fire({ // Confirma que la cuenta se creó.
        icon: 'success', // Indica que el registro fue correcto.
        title: 'Registro exitoso', // Muestra el título de confirmación.
        text: 'Tu cuenta se creó correctamente. Ya puedes iniciar sesión.', // Informa el siguiente paso.
      })
      navegar('/login', { replace: true }) // Abre el formulario de acceso.
    } catch (errorRegistro) { // Maneja fallos al comunicarse con el servidor.
      setError(errorRegistro.message) // Muestra el motivo del fallo.
    } finally { // Ejecuta acciones al terminar la petición.
      setEnviando(false) // Habilita nuevamente el botón.
    }
  }

  return ( // Muestra la marca y el formulario de registro.
    <>
      <header className="brand-hero"> {/* Presenta la marca de la aplicación. */}
        <h1 className="brand-title">
          <svg viewBox="0 0 32 32" aria-hidden="true"> {/* Dibuja el ícono de nota. */}
            <path d="M7 3h13l6 6v20H7z" />
            <path d="M20 3v7h6M11 16h11M11 21h11M11 26h7" />
          </svg>
          FastNota
        </h1>
        <p className="brand-tagline">Bloc de notas web minimalista. Entra, escribe y sigue con tu día</p>
      </header>
      <main className="page"> {/* Contiene el formulario de registro. */}
        <h1>Registro</h1>
        <form className="form" onSubmit={registrarUsuario} noValidate> {/* Procesa el registro con validación propia. */}
          <div className="row g-2"> {/* Acomoda nombre y apellido en una fila. */}
            <label className="field col-md-6">
              Nombre
              <input className="form-control" type="text" name="nombre" autoComplete="given-name" required />
            </label>
            <label className="field col-md-6">
              Apellido
              <input className="form-control" type="text" name="apellido" autoComplete="family-name" required />
            </label>
          </div>

          <label className="field">
            Correo electrónico o teléfono
            <input className="form-control" type="text" name="correoOTelefono" autoComplete="email" required />
          </label>

          <label className="field">
            Contraseña
            <input className="form-control" type="password" name="contrasena" autoComplete="new-password" minLength={8} required />
          </label>

          <label className="field">
            Fecha de nacimiento
            <input className="form-control" type="date" name="fechaNacimiento" autoComplete="bday" required />
          </label>

          <fieldset className="border-0 p-0 d-flex flex-wrap gap-3"> {/* Permite seleccionar el género. */}
            <legend className="w-100 mb-1">Género</legend>
            <label className="d-flex align-items-center gap-2"><input className="form-check-input" type="radio" name="genero" value="mujer" required /> Mujer</label>
            <label className="d-flex align-items-center gap-2"><input className="form-check-input" type="radio" name="genero" value="hombre" /> Hombre</label>
            <label className="d-flex align-items-center gap-2"><input className="form-check-input" type="radio" name="genero" value="otro" /> Otro</label>
          </fieldset>

          {error && <p className="form-error" role="alert">{error}</p>} {/* Muestra el error del formulario. */}

          <div className="form-actions"> {/* Alinea ambos botones con el mismo ancho. */}
            <button className="button button-primary" type="submit" disabled={enviando}>
              {enviando ? 'Registrando...' : 'Registrarse'}
            </button>
            <NavLink className="button button-secondary" to="/login">Ya tengo cuenta</NavLink>
          </div>
        </form>
      </main>
    </>
  )
}

export default Registro // Exporta el formulario de registro.
