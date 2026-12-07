import { randomUUID } from 'node:crypto' 
import { existsSync, readFileSync, writeFileSync } from 'node:fs' 
import { fileURLToPath } from 'node:url' 
import cors from 'cors' 
import express from 'express' 

const app = express() 
const PUERTO = process.env.PORT || 3000 
const rutaBaseDatos = fileURLToPath(new URL('./db.json', import.meta.url)) 

if (!existsSync(rutaBaseDatos)) { 
  writeFileSync(rutaBaseDatos, JSON.stringify({ usuarios: [], notas: [] }, null, 2)) 
}

app.use(cors()) 
app.use(express.json()) 

function leerBaseDatos() { 
  return JSON.parse(readFileSync(rutaBaseDatos, 'utf8')) 
}

function guardarBaseDatos(baseDatos) { 
  writeFileSync(rutaBaseDatos, JSON.stringify(baseDatos, null, 2)) 
}

function normalizarContacto(contacto) { 
  return contacto.toLowerCase().replace(/\s/g, '') 
}

function esMayorDe10Anios(fechaNacimiento) { 
  if (typeof fechaNacimiento !== 'string') { 
    return false 
  }

  const fechaIngresada = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaNacimiento) 

  if (!fechaIngresada) { 
    return false 
  }

  const anio = Number(fechaIngresada[1]) 
  const mes = Number(fechaIngresada[2]) 
  const dia = Number(fechaIngresada[3]) 
  const fecha = new Date(anio, mes - 1, dia) 

  if ( 
    fecha.getFullYear() !== anio ||
    fecha.getMonth() !== mes - 1 ||
    fecha.getDate() !== dia
  ) {
    return false 
  }

  const fechaMaxima = new Date() 
  fechaMaxima.setFullYear(fechaMaxima.getFullYear() - 10) 
  const fechaMaxima10Anios = `${fechaMaxima.getFullYear()}-${String(fechaMaxima.getMonth() + 1).padStart(2, '0')}-${String(fechaMaxima.getDate()).padStart(2, '0')}` 

  return fechaNacimiento <= fechaMaxima10Anios 
}

function crearRutaNombre(nombreCompleto, usuarios) { 
  const nombreNormalizado = nombreCompleto 
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'usuario'
  const rutasOcupadas = new Set(usuarios.map((usuario) => usuario.rutaNombre)) 
  let rutaNombre = nombreNormalizado 
  let numero = 2 

  while (rutasOcupadas.has(rutaNombre)) { 
    rutaNombre = `${nombreNormalizado}-${numero}` 
    numero += 1 
  }

  return rutaNombre 
}

function usuarioPublico(usuario) { 
  const { contrasena, ...datosPublicos } = usuario 
  return datosPublicos 
}

app.post('/api/registro', (req, res) => { 
  const {
    nombre,
    apellido,
    correoOTelefono,
    contrasena,
    fechaNacimiento,
    genero,
  } = req.body || {}

  if ( 
    !nombre ||
    !apellido ||
    !correoOTelefono ||
    !contrasena ||
    !fechaNacimiento ||
    !genero
  ) {
    return res.status(400).json({ error: 'Completa todos los campos.' }) 
  }

  if (String(contrasena).length < 8) { 
    return res.status(400).json({
      error: 'La contraseña debe tener al menos 8 caracteres.',
    }) 
  }

  if (!esMayorDe10Anios(fechaNacimiento)) { 
    return res.status(400).json({ error: 'Debes tener al menos 10 años.' }) 
  }

  const baseDatos = leerBaseDatos() 
  const contactoNormalizado = normalizarContacto(String(correoOTelefono)) 
  const contactoExiste = baseDatos.usuarios.some(
    (usuario) => normalizarContacto(usuario.correoOTelefono) === contactoNormalizado 
  )

  if (contactoExiste) { 
    return res.status(400).json({
      error: 'Ya existe una cuenta con ese correo o teléfono.',
    }) 
  }

  const nuevoUsuario = { 
    id: randomUUID(), 
    rutaNombre: crearRutaNombre(`${nombre}-${apellido}`, baseDatos.usuarios), 
    nombre, 
    apellido, 
    correoOTelefono, 
    contrasena, 
    fechaNacimiento, 
    genero, 
  }

  baseDatos.usuarios.push(nuevoUsuario) 
  guardarBaseDatos(baseDatos) 
  return res.status(201).json(usuarioPublico(nuevoUsuario)) 
})

app.post('/api/login', (req, res) => { 
  const { correoOTelefono, contrasena } = req.body || {} 

  if (!String(correoOTelefono || '').trim() || !String(contrasena || '').trim()) { 
    return res.status(401).json({
      error: 'El correo o teléfono y la contraseña no coinciden.',
    }) 
  }

  const baseDatos = leerBaseDatos() 
  const usuario = baseDatos.usuarios.find( 
    (cuenta) =>
      normalizarContacto(cuenta.correoOTelefono) ===
        normalizarContacto(String(correoOTelefono)) &&
      cuenta.contrasena === contrasena
  )

  if (!usuario) { 
    return res.status(401).json({
      error: 'El correo o teléfono y la contraseña no coinciden.',
    }) 
  }

  return res.status(200).json(usuarioPublico(usuario)) 
})

app.put('/api/usuarios/:id', (req, res) => { 
  const {
    nombre,
    apellido,
    correoOTelefono,
    fechaNacimiento,
    genero,
    contrasena,
  } = req.body || {}

  if (!nombre || !apellido || !correoOTelefono || !fechaNacimiento || !genero) { 
    return res.status(400).json({ error: 'Completa todos los campos.' }) 
  }

  if (!esMayorDe10Anios(fechaNacimiento)) { 
    return res.status(400).json({ error: 'Debes tener al menos 10 años.' }) 
  }

  if (contrasena && contrasena.length < 8) { 
    return res.status(400).json({
      error: 'La contraseña debe tener al menos 8 caracteres.',
    }) 
  }

  const baseDatos = leerBaseDatos() 
  const usuario = baseDatos.usuarios.find((cuenta) => cuenta.id === req.params.id) 

  if (!usuario) { 
    return res.status(404).json({ error: 'El usuario no existe.' }) 
  }

  const contactoNormalizado = normalizarContacto(String(correoOTelefono)) 
  const contactoExiste = baseDatos.usuarios.some(
    (cuenta) =>
      cuenta.id !== usuario.id &&
      normalizarContacto(cuenta.correoOTelefono) === contactoNormalizado
  )

  if (contactoExiste) { 
    return res.status(400).json({
      error: 'Ya existe una cuenta con ese correo o teléfono.',
    }) 
  }

  usuario.nombre = String(nombre).trim() 
  usuario.apellido = String(apellido).trim() 
  usuario.correoOTelefono = String(correoOTelefono).trim() 
  usuario.fechaNacimiento = fechaNacimiento 
  usuario.genero = genero 
  usuario.rutaNombre = crearRutaNombre( 
    `${usuario.nombre}-${usuario.apellido}`, 
    baseDatos.usuarios.filter((cuenta) => cuenta.id !== usuario.id) 
  )

  if (contrasena) { 
    usuario.contrasena = contrasena 
  }

  guardarBaseDatos(baseDatos) 
  return res.status(200).json(usuarioPublico(usuario)) 
})

app.get('/api/notas/:usuarioId', (req, res) => { 
  const baseDatos = leerBaseDatos() 
  const notas = baseDatos.notas.filter( 
    (nota) => nota.usuarioId === req.params.usuarioId
  )

  return res.status(200).json(notas) 
})

app.post('/api/notas', (req, res) => { 
  const { usuarioId, titulo, descripcion } = req.body || {} 

  if (!String(usuarioId || '').trim() || !String(titulo || '').trim()) { 
    return res.status(400).json({
      error: 'El usuario y el título de la nota son obligatorios.',
    }) 
  }

  const nuevaNota = { 
    id: randomUUID(), 
    usuarioId, 
    titulo: String(titulo).trim(), 
    descripcion: descripcion || '', 
    completada: false, 
    fecha: new Date().toLocaleDateString('es-MX'), 
  }
  const baseDatos = leerBaseDatos() 

  if (!baseDatos.usuarios.some((usuario) => usuario.id === usuarioId)) { 
    return res.status(404).json({ error: 'Usuario no encontrado.' }) 
  }

  baseDatos.notas.push(nuevaNota) 
  guardarBaseDatos(baseDatos) 

  return res.status(201).json(nuevaNota) 
})

app.put('/api/notas/:id', (req, res) => { 
  const body = req.body || {} 
  const { titulo, descripcion, completada } = body 
  const baseDatos = leerBaseDatos() 
  const nota = baseDatos.notas.find((elemento) => elemento.id === req.params.id) 

  if (!nota) { 
    return res.status(404).json({ error: 'La nota no existe.' }) 
  }

  if (Object.prototype.hasOwnProperty.call(body, 'titulo')) { 
    if (typeof titulo !== 'string' || titulo.trim().length === 0) { 
      return res.status(400).json({
        error: 'El título de la nota no puede estar vacío.',
      }) 
    }

    nota.titulo = titulo.trim() 
  }

  if (typeof descripcion === 'string') { 
    nota.descripcion = descripcion 
  }

  if (typeof completada === 'boolean') { 
    nota.completada = completada 
  }

  delete nota.imagenUrl 
  guardarBaseDatos(baseDatos) 
  return res.status(200).json(nota) 
})

app.delete('/api/notas/:id', (req, res) => { 
  const baseDatos = leerBaseDatos() 
  const indice = baseDatos.notas.findIndex( 
    (nota) => nota.id === req.params.id
  )

  if (indice === -1) { 
    return res.status(404).json({ error: 'La nota no existe.' }) 
  }

  baseDatos.notas.splice(indice, 1) 
  guardarBaseDatos(baseDatos) 
  return res.status(200).json({ mensaje: 'Nota eliminada' }) 
})

app.listen(PUERTO, () => { 
  console.log(`API lista en http://localhost:${PUERTO}`) 
})
