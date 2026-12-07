import { useState } from 'react' 
import { NavLink, useNavigate } from 'react-router-dom' 
import Swal from 'sweetalert2' 

function contactoValido(contacto) { 
  const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto) 
  const digitos = contacto.replace(/\D/g, '') 
  const telefonoValido =
    /^\+?[\d\s()-]+$/.test(contacto) && 
    digitos.length >= 7 && 
    digitos.length <= 15 

  return correoValido || telefonoValido 
}

function Registro() { 
  const navegar = useNavigate() 
  const [error, setError] = useState('') 
  const [enviando, setEnviando] = useState(false) 
  const fechaMaxima = new Date() 
  fechaMaxima.setFullYear(fechaMaxima.getFullYear() - 10) 
  const fechaMaxima10Anios = `${fechaMaxima.getFullYear()}-${String(fechaMaxima.getMonth() + 1).padStart(2, '0')}-${String(fechaMaxima.getDate()).padStart(2, '0')}` 

  async function registrarUsuario(evento) { 
    evento.preventDefault() 
    setError('') 

    const formulario = new FormData(evento.currentTarget) 
    const nombre = String(formulario.get('nombre') || '').trim() 
    const apellido = String(formulario.get('apellido') || '').trim() 
    const correoOTelefono = String(formulario.get('correoOTelefono') || '').trim() 
    const contrasena = String(formulario.get('contrasena') || '') 
    const fechaNacimiento = String(formulario.get('fechaNacimiento') || '') 
    const genero = String(formulario.get('genero') || '') 

    if (!nombre || !apellido || !correoOTelefono || !contrasena || !fechaNacimiento || !genero) { 
      setError('Completa todos los campos.') 
      return 
    }

    if (!contactoValido(correoOTelefono)) { 
      setError('Escribe un correo electrónico o teléfono válido.') 
      return 
    }

    if (contrasena.length < 8) { 
      setError('La contraseña debe tener al menos 8 caracteres.') 
      return 
    }

    const fechaIngresada = new Date(`${fechaNacimiento}T00:00:00`) 
    if (Number.isNaN(fechaIngresada.getTime())) { 
      setError('La fecha de nacimiento no es válida.') 
      return 
    }

    if (fechaNacimiento > fechaMaxima10Anios) { 
      setError('Debes tener al menos 10 años para registrarte.') 
      return 
    }

    setEnviando(true) 

    try { 
      const respuesta = await fetch('https://proyecto-final-fastnota.onrender.com/api/registro', {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ 
          nombre,
          apellido,
          correoOTelefono,
          contrasena,
          fechaNacimiento,
          genero,
        }),
      })
      const datos = await respuesta.json() 

      if (!respuesta.ok) { 
        setError(datos.error || 'No se pudo completar el registro.') 
        return 
      }

      await Swal.fire({ 
        icon: 'success', 
        title: 'Registro exitoso', 
        text: 'Tu cuenta se creó correctamente. Ya puedes iniciar sesión.', 
      })
      navegar('/login', { replace: true }) 
    } catch (errorRegistro) { 
      setError(errorRegistro.message) 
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
        <h1>Registro</h1>
        <form className="form" onSubmit={registrarUsuario} noValidate> 
          <div className="row g-2"> 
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

          <fieldset className="border-0 p-0 d-flex flex-wrap gap-3"> 
            <legend className="w-100 mb-1">Género</legend>
            <label className="d-flex align-items-center gap-2"><input className="form-check-input" type="radio" name="genero" value="mujer" required /> Mujer</label>
            <label className="d-flex align-items-center gap-2"><input className="form-check-input" type="radio" name="genero" value="hombre" /> Hombre</label>
            <label className="d-flex align-items-center gap-2"><input className="form-check-input" type="radio" name="genero" value="otro" /> Otro</label>
          </fieldset>

          {error && <p className="form-error" role="alert">{error}</p>} 

          <div className="form-actions"> 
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

export default Registro 
