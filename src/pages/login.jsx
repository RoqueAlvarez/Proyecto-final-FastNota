import { useState, useContext } from 'react' // Importa hooks para estado y contexto.
import { NavLink, useNavigate } from 'react-router-dom' // Importa enlaces y navegación.
import Swal from 'sweetalert2' // Importa las alertas de la aplicación.
import Contexto from '../context/Contexto.jsx' // Importa el contexto de sesión.

function InicioSesion() { // Define el formulario de acceso.
  const navegar = useNavigate() // Prepara la navegación después del acceso.
  const { login } = useContext(Contexto) // Obtiene la acción para guardar la sesión.
  const [error, setError] = useState('') // Guarda el mensaje de validación.
  const [enviando, setEnviando] = useState(false) // Indica si la petición está en curso.

  async function iniciarSesion(evento) { // Procesa el envío del formulario.
    evento.preventDefault() // Evita que el formulario recargue la página.
    setError('') // Limpia mensajes anteriores.

    const formulario = new FormData(evento.currentTarget) // Lee los valores del formulario.
    const correoOTelefono = String(formulario.get('correoOTelefono') || '').trim() // Lee y limpia el contacto.
    const contrasena = String(formulario.get('contrasena') || '') // Lee la contraseña.

    if (!correoOTelefono || !contrasena) { // Comprueba que ambos campos tengan valor.
      setError('Escribe tu correo o teléfono y contraseña.') // Muestra el error de campos vacíos.
      return // Detiene el envío.
    }

    setEnviando(true) // Deshabilita el botón mientras se procesa la petición.

    try { // Envía las credenciales al servidor.
      const respuesta = await fetch('https://proyecto-final-fastnota.onrender.com/api/login', {
        method: 'POST', // Envía una solicitud de acceso.
        headers: { 'Content-Type': 'application/json' }, // Indica que el cuerpo está en JSON.
        body: JSON.stringify({ correoOTelefono, contrasena }), // Envía el contacto y la contraseña.
      })
      const usuario = await respuesta.json() // Lee la respuesta del servidor.

      if (!respuesta.ok) { // Comprueba si el servidor rechazó el acceso.
        setError(usuario.error || 'No se pudo iniciar sesión.') // Muestra el error recibido.
        return // Detiene el flujo de acceso.
      }

      login(usuario) // Guarda el usuario en la sesión activa.

      await Swal.fire({ // Muestra una confirmación antes de navegar.
        icon: 'success', // Indica que el acceso fue correcto.
        title: 'Acceso correcto!', // Muestra el título de confirmación.
        text: 'Estas siendo redirigido ...', // Informa que se abrirá el inicio.
      })

      navegar('/home', { replace: true }) // Abre Inicio sin conservar el formulario en el historial.
    } catch (errorLogin) { // Maneja fallos al comunicarse con el servidor.
      setError(errorLogin.message) // Muestra el motivo del fallo.
    } finally { // Ejecuta acciones al terminar la petición.
      setEnviando(false) // Habilita nuevamente el botón.
    }
  }

  return ( // Muestra la marca y el formulario de acceso.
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
      <main className="page"> {/* Contiene el formulario de acceso. */}
        <h1>Iniciar sesión</h1>
        <form className="form" onSubmit={iniciarSesion} noValidate> {/* Procesa el acceso con validación propia. */}
          <label className="field">
            Correo electrónico o teléfono
            <input className="form-control" type="text" name="correoOTelefono" autoComplete="username" />
          </label>
          <label className="field">
            Contraseña
            <input className="form-control" type="password" name="contrasena" autoComplete="current-password" />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>} {/* Muestra el error del formulario. */}
          <div className="form-actions"> {/* Alinea los botones con el mismo ancho. */}
            <button className="button button-primary" type="submit" disabled={enviando}>
              {enviando ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </button>
            <NavLink className="button button-secondary" to="/registro">Crear cuenta nueva</NavLink>
          </div>
        </form>
      </main>
    </>
  )
}

export default InicioSesion // Exporta el formulario de acceso.
