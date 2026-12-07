import { useState, useContext } from 'react' 
import { NavLink, useNavigate } from 'react-router-dom' 
import Swal from 'sweetalert2' 
import Contexto from '../context/Contexto.jsx' 

function InicioSesion() { 
  const navegar = useNavigate() 
  const { login } = useContext(Contexto) 
  const [error, setError] = useState('') 
  const [enviando, setEnviando] = useState(false) 

  async function iniciarSesion(evento) { 
    evento.preventDefault() 
    setError('') 

    const formulario = new FormData(evento.currentTarget) 
    const correoOTelefono = String(formulario.get('correoOTelefono') || '').trim() 
    const contrasena = String(formulario.get('contrasena') || '') 

    if (!correoOTelefono || !contrasena) { 
      setError('Escribe tu correo o teléfono y contraseña.') 
      return 
    }

    setEnviando(true) 

    try { 
      const respuesta = await fetch('https://proyecto-final-fastnota.onrender.com/api/login', {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ correoOTelefono, contrasena }), 
      })
      const usuario = await respuesta.json() 

      if (!respuesta.ok) { 
        setError(usuario.error || 'No se pudo iniciar sesión.') 
        return 
      }

      login(usuario) 

      await Swal.fire({ 
        icon: 'success', 
        title: 'Acceso correcto!', 
        text: 'Estas siendo redirigido ...', 
      })

      navegar('/home', { replace: true }) 
    } catch (errorLogin) { 
      setError(errorLogin.message) 
    } finally { 
      setEnviando(false) 
    }
  }

  return ( 
    <>
      <header className="brand-hero"> 
        <h1 className="brand-title">
          <svg viewBox="0 0 32 32" aria-hidden="true"> 
            <path d="M7 3h13l6 6v20H7z" />
            <path d="M20 3v7h6M11 16h11M11 21h11M11 26h7" />
          </svg>
          FastNota
        </h1>
        <p className="brand-tagline">Bloc de notas web minimalista. Entra, escribe y sigue con tu día</p>
      </header>
      <main className="page"> 
        <h1>Iniciar sesión</h1>
        <form className="form" onSubmit={iniciarSesion} noValidate> 
          <label className="field">
            Correo electrónico o teléfono
            <input className="form-control" type="text" name="correoOTelefono" autoComplete="username" />
          </label>
          <label className="field">
            Contraseña
            <input className="form-control" type="password" name="contrasena" autoComplete="current-password" />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>} 
          <div className="form-actions"> 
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

export default InicioSesion 
