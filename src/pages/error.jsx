import { useContext } from 'react' // Importa el hook para consultar el contexto.
import { NavLink, useLocation } from 'react-router-dom' // Importa los enlaces y la ubicación actual.
import Contexto from '../context/Contexto.jsx' // Importa el estado de sesión.

const PaginaError = () => { // Define la vista que informa errores de navegación.
  const ubicacion = useLocation() // Recupera el mensaje enviado por la ruta anterior.
  const { usuario } = useContext(Contexto) // Consulta si existe una sesión activa.
  const mensaje = ubicacion.state && ubicacion.state.mensaje // Obtiene el detalle del error.

  return (
    <main className="page error-page">
      <h1>Error</h1> {/* Muestra el encabezado del error. */}
      <p role="alert">{mensaje || 'La página solicitada no existe.'}</p> {/* Muestra la causa del error */}
      <nav className="navigation-links" aria-label="Navegación"> {/* Presenta las opciones según la sesión. */}
        {usuario ? (
          <NavLink className="button button-primary" to="/home">{/* Regresa al inicio con sesión activa. */}Inicio</NavLink>
        ) : (
          <>
            <NavLink className="button button-primary" to="/login">Iniciar sesión</NavLink> {/* Abre el acceso sin sesión. */}
            <NavLink className="button button-secondary" to="/registro">Registro</NavLink> {/* Abre el registro sin sesión. */}
          </>
        )}
      </nav>
    </main>
  )
}

export default PaginaError // Exporta la vista de error.