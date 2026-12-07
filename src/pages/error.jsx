import { useContext } from 'react' 
import { NavLink, useLocation } from 'react-router-dom' 
import Contexto from '../context/Contexto.jsx' 

const PaginaError = () => { 
  const ubicacion = useLocation() 
  const { usuario } = useContext(Contexto) 
  const mensaje = ubicacion.state && ubicacion.state.mensaje 

  return (
    <main className="page error-page">
      <h1>Error</h1> 
      <p role="alert">{mensaje || 'La página solicitada no existe.'}</p> 
      <nav className="navigation-links" aria-label="Navegación"> 
        {usuario ? (
          <NavLink className="button button-primary" to="/home">Inicio</NavLink>
        ) : (
          <>
            <NavLink className="button button-primary" to="/login">Iniciar sesión</NavLink> 
            <NavLink className="button button-secondary" to="/registro">Registro</NavLink> 
          </>
        )}
      </nav>
    </main>
  )
}

export default PaginaError 