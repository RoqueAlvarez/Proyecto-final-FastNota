import { useContext, useState } from 'react' 
import { NavLink, useNavigate } from 'react-router-dom' 
import Swal from 'sweetalert2' 
import Contexto from '../context/Contexto.jsx' 

function EditarPerfil() { 
  const navegar = useNavigate() 
  const { usuario, login, cerrar_sesion } = useContext(Contexto) 
  const fechaMaxima = new Date() 
  fechaMaxima.setFullYear(fechaMaxima.getFullYear() - 10) 
  const fechaMaxima10Anios = `${fechaMaxima.getFullYear()}-${String(fechaMaxima.getMonth() + 1).padStart(2, '0')}-${String(fechaMaxima.getDate()).padStart(2, '0')}` 
  const [formulario, setFormulario] = useState({ 
    nombre: usuario.nombre,
    apellido: usuario.apellido,
    correoOTelefono: usuario.correoOTelefono,
    fechaNacimiento: usuario.fechaNacimiento,
    genero: usuario.genero,
    contrasena: '',
  })
  const [error, setError] = useState('') 
  const [guardando, setGuardando] = useState(false) 

  function actualizarCampo(evento) { 
    setFormulario((datosActuales) => ({ 
      ...datosActuales,
      [evento.target.name]: evento.target.value, 
    }))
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

  async function guardarCambios(evento) { 
    evento.preventDefault() 
    setError('') 

    const { nombre, apellido, correoOTelefono, fechaNacimiento, genero, contrasena } = formulario 
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoOTelefono) 
    const digitos = correoOTelefono.replace(/\D/g, '') 
    const telefonoValido =
      /^\+?[\d\s()-]+$/.test(correoOTelefono) && 
      digitos.length >= 7 && 
      digitos.length <= 15 
    const fechaIngresada = new Date(`${fechaNacimiento}T00:00:00`) 

    if (!nombre.trim() || !apellido.trim() || !correoOTelefono.trim() || !fechaNacimiento || !genero) { 
      setError('Completa todos los campos.') 
      return 
    }

    if (!correoValido && !telefonoValido) { 
      setError('Escribe un correo electrónico o teléfono válido.') 
      return 
    }

    if (Number.isNaN(fechaIngresada.getTime())) { 
      setError('La fecha de nacimiento no es válida.') 
      return 
    }

    if (fechaNacimiento > fechaMaxima10Anios) { 
      setError('Debes tener al menos 10 años.') 
      return 
    }

    if (contrasena && contrasena.length < 8) { 
      setError('La contraseña debe tener al menos 8 caracteres.') 
      return 
    }

    setGuardando(true) 

    try { 
      const respuesta = await fetch(`https://proyecto-final-fastnota.onrender.com/api/usuarios/${usuario.id}`, {
        method: 'PUT', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(formulario), 
      })
      const usuarioActualizado = await respuesta.json() 

      if (!respuesta.ok) { 
        setError(usuarioActualizado.error || 'No se pudieron guardar los cambios.') 
        return 
      }

      login(usuarioActualizado) 
      await Swal.fire({ 
        icon: 'success', 
        title: 'Perfil actualizado', 
        text: 'Tus datos se guardaron correctamente.', 
      })
      navegar(`/usuario/${usuarioActualizado.rutaNombre}`, { replace: true }) 
    } catch (errorActualizacion) { 
      setError(errorActualizacion.message) 
    } finally { 
      setGuardando(false) 
    }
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
          <NavLink className="btn btn-outline-light" to="/home">Home</NavLink>
          <NavLink className="btn btn-outline-light" to={`/usuario/${usuario.rutaNombre}`}>Mi Perfil</NavLink>
          <button className="btn btn-outline-light" type="button" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </nav>

      <main className="notas-container"> 
        <h1>Editar datos</h1>
        <form className="form perfil-formulario" onSubmit={guardarCambios}> 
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
          {error && <p className="form-error" role="alert">{error}</p>} 
          <div className="form-actions"> 
            <button className="button button-primary" type="submit" disabled={guardando}>Guardar cambios</button>
            <NavLink className="button button-secondary" to={`/usuario/${usuario.rutaNombre}`}>Cancelar</NavLink>
          </div>
        </form>
      </main>
    </>
  )
}

export default EditarPerfil 
