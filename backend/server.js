import { randomUUID } from 'node:crypto' // Genera identificadores únicos para usuarios y notas.
import { existsSync, readFileSync, writeFileSync } from 'node:fs' // Lee y guarda la base JSON.
import { fileURLToPath } from 'node:url' // Convierte la ruta de la base al formato local.
import cors from 'cors' // Permite peticiones desde el frontend.
import express from 'express' // Importa el servidor HTTP.

const app = express() // Crea la aplicación del servidor.
const PUERTO = process.env.PORT || 3000 // Usa el puerto asignado por el servidor o el 3000 en local.
const rutaBaseDatos = fileURLToPath(new URL('./db.json', import.meta.url)) // Define la ruta de la base JSON.

if (!existsSync(rutaBaseDatos)) { // Comprueba si la base JSON ya existe.
  writeFileSync(rutaBaseDatos, JSON.stringify({ usuarios: [], notas: [] }, null, 2)) // Crea una base vacía.
}

app.use(cors()) // Habilita solicitudes del frontend.
app.use(express.json()) // Permite leer cuerpos JSON.

function leerBaseDatos() { // Lee los datos persistidos.
  return JSON.parse(readFileSync(rutaBaseDatos, 'utf8')) // Convierte el JSON a un objeto.
}

function guardarBaseDatos(baseDatos) { // Persiste los datos actualizados.
  writeFileSync(rutaBaseDatos, JSON.stringify(baseDatos, null, 2)) // Escribe el objeto como JSON legible.
}

function normalizarContacto(contacto) { // Normaliza el correo o teléfono para compararlo.
  return contacto.toLowerCase().replace(/\s/g, '') // Quita mayúsculas y espacios.
}

function esMayorDe10Anios(fechaNacimiento) { // Valida que la persona tenga al menos diez años.
  if (typeof fechaNacimiento !== 'string') { // Rechaza valores que no sean texto.
    return false // Indica que la fecha no es válida.
  }

  const fechaIngresada = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaNacimiento) // Comprueba el formato de la fecha.

  if (!fechaIngresada) { // Comprueba si la fecha usa el formato esperado.
    return false // Rechaza el formato incorrecto.
  }

  const anio = Number(fechaIngresada[1]) // Obtiene el año ingresado.
  const mes = Number(fechaIngresada[2]) // Obtiene el mes ingresado.
  const dia = Number(fechaIngresada[3]) // Obtiene el día ingresado.
  const fecha = new Date(anio, mes - 1, dia) // Crea la fecha para validar sus partes.

  if ( // Comprueba que JavaScript no haya ajustado una fecha inexistente.
    fecha.getFullYear() !== anio ||
    fecha.getMonth() !== mes - 1 ||
    fecha.getDate() !== dia
  ) {
    return false // Rechaza una fecha inexistente.
  }

  const fechaMaxima = new Date() // Obtiene la fecha actual.
  fechaMaxima.setFullYear(fechaMaxima.getFullYear() - 10) // Calcula el límite de diez años.
  const fechaMaxima10Anios = `${fechaMaxima.getFullYear()}-${String(fechaMaxima.getMonth() + 1).padStart(2, '0')}-${String(fechaMaxima.getDate()).padStart(2, '0')}` // Formatea el límite como YYYY-MM-DD.

  return fechaNacimiento <= fechaMaxima10Anios // Acepta fechas anteriores o iguales al límite.
}

function crearRutaNombre(nombreCompleto, usuarios) { // Crea un nombre de ruta único para el perfil.
  const nombreNormalizado = nombreCompleto // Parte del nombre completo recibido.
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'usuario'
  const rutasOcupadas = new Set(usuarios.map((usuario) => usuario.rutaNombre)) // Guarda las rutas ya usadas.
  let rutaNombre = nombreNormalizado // Inicia con el nombre normalizado.
  let numero = 2 // Define el primer número para una ruta repetida.

  while (rutasOcupadas.has(rutaNombre)) { // Busca una ruta que todavía no exista.
    rutaNombre = `${nombreNormalizado}-${numero}` // Agrega un número al nombre repetido.
    numero += 1 // Prepara el siguiente número disponible.
  }

  return rutaNombre // Devuelve la ruta única.
}

function usuarioPublico(usuario) { // Prepara los datos del usuario para responder al cliente.
  const { contrasena, ...datosPublicos } = usuario // Separa la contraseña para no exponerla.
  return datosPublicos // Devuelve los datos públicos.
}

app.post('/api/registro', (req, res) => { // Registra una cuenta nueva.
  const {
    nombre,
    apellido,
    correoOTelefono,
    contrasena,
    fechaNacimiento,
    genero,
  } = req.body || {}

  if ( // Comprueba que se hayan recibido todos los datos obligatorios.
    !nombre ||
    !apellido ||
    !correoOTelefono ||
    !contrasena ||
    !fechaNacimiento ||
    !genero
  ) {
    return res.status(400).json({ error: 'Completa todos los campos.' }) // Informa que faltan datos.
  }

  if (String(contrasena).length < 8) { // Comprueba la longitud mínima de contraseña.
    return res.status(400).json({
      error: 'La contraseña debe tener al menos 8 caracteres.',
    }) // Informa que la contraseña no cumple el requisito.
  }

  if (!esMayorDe10Anios(fechaNacimiento)) { // Verifica la edad mínima.
    return res.status(400).json({ error: 'Debes tener al menos 10 años.' }) // Rechaza la fecha inválida.
  }

  const baseDatos = leerBaseDatos() // Carga usuarios y notas guardados.
  const contactoNormalizado = normalizarContacto(String(correoOTelefono)) // Normaliza el contacto ingresado.
  const contactoExiste = baseDatos.usuarios.some(
    (usuario) => normalizarContacto(usuario.correoOTelefono) === contactoNormalizado // Busca un contacto duplicado.
  )

  if (contactoExiste) { // Comprueba si el contacto ya pertenece a otra cuenta.
    return res.status(400).json({
      error: 'Ya existe una cuenta con ese correo o teléfono.',
    }) // Informa que el contacto ya está registrado.
  }

  const nuevoUsuario = { // Prepara el nuevo registro.
    id: randomUUID(), // Asigna un identificador único.
    rutaNombre: crearRutaNombre(`${nombre}-${apellido}`, baseDatos.usuarios), // Crea la ruta del perfil.
    nombre, // Guarda el nombre.
    apellido, // Guarda el apellido.
    correoOTelefono, // Guarda el contacto.
    contrasena, // Guarda la contraseña.
    fechaNacimiento, // Guarda la fecha de nacimiento.
    genero, // Guarda el género.
  }

  baseDatos.usuarios.push(nuevoUsuario) // Agrega la cuenta a la base.
  guardarBaseDatos(baseDatos) // Persiste los cambios.
  return res.status(201).json(usuarioPublico(nuevoUsuario)) // Devuelve los datos sin contraseña.
})

app.post('/api/login', (req, res) => { // Verifica las credenciales de una cuenta.
  const { correoOTelefono, contrasena } = req.body || {} // Lee el contacto y la contraseña.

  if (!String(correoOTelefono || '').trim() || !String(contrasena || '').trim()) { // Rechaza credenciales vacías.
    return res.status(401).json({
      error: 'El correo o teléfono y la contraseña no coinciden.',
    }) // Devuelve el mensaje de acceso no válido.
  }

  const baseDatos = leerBaseDatos() // Carga las cuentas registradas.
  const usuario = baseDatos.usuarios.find( // Busca una cuenta con contacto y contraseña coincidentes.
    (cuenta) =>
      normalizarContacto(cuenta.correoOTelefono) ===
        normalizarContacto(String(correoOTelefono)) &&
      cuenta.contrasena === contrasena
  )

  if (!usuario) { // Comprueba si se encontró la cuenta.
    return res.status(401).json({
      error: 'El correo o teléfono y la contraseña no coinciden.',
    }) // Rechaza credenciales incorrectas.
  }

  return res.status(200).json(usuarioPublico(usuario)) // Devuelve los datos públicos de la cuenta.
})

app.put('/api/usuarios/:id', (req, res) => { // Actualiza el perfil de una cuenta.
  const {
    nombre,
    apellido,
    correoOTelefono,
    fechaNacimiento,
    genero,
    contrasena,
  } = req.body || {}

  if (!nombre || !apellido || !correoOTelefono || !fechaNacimiento || !genero) { // Comprueba los campos obligatorios.
    return res.status(400).json({ error: 'Completa todos los campos.' }) // Informa que faltan datos.
  }

  if (!esMayorDe10Anios(fechaNacimiento)) { // Verifica que la edad mínima siga siendo válida.
    return res.status(400).json({ error: 'Debes tener al menos 10 años.' }) // Rechaza una edad menor.
  }

  if (contrasena && contrasena.length < 8) { // Comprueba la nueva contraseña si se envió.
    return res.status(400).json({
      error: 'La contraseña debe tener al menos 8 caracteres.',
    }) // Informa que la contraseña es demasiado corta.
  }

  const baseDatos = leerBaseDatos() // Carga las cuentas registradas.
  const usuario = baseDatos.usuarios.find((cuenta) => cuenta.id === req.params.id) // Busca la cuenta solicitada.

  if (!usuario) { // Comprueba que la cuenta exista.
    return res.status(404).json({ error: 'El usuario no existe.' }) // Informa que la cuenta no existe.
  }

  const contactoNormalizado = normalizarContacto(String(correoOTelefono)) // Normaliza el contacto nuevo.
  const contactoExiste = baseDatos.usuarios.some(
    (cuenta) =>
      cuenta.id !== usuario.id &&
      normalizarContacto(cuenta.correoOTelefono) === contactoNormalizado
  )

  if (contactoExiste) { // Comprueba que otra cuenta no use el mismo contacto.
    return res.status(400).json({
      error: 'Ya existe una cuenta con ese correo o teléfono.',
    }) // Informa que el contacto ya está registrado.
  }

  usuario.nombre = String(nombre).trim() // Actualiza el nombre.
  usuario.apellido = String(apellido).trim() // Actualiza el apellido.
  usuario.correoOTelefono = String(correoOTelefono).trim() // Actualiza el contacto.
  usuario.fechaNacimiento = fechaNacimiento // Actualiza la fecha de nacimiento.
  usuario.genero = genero // Actualiza el género.
  usuario.rutaNombre = crearRutaNombre( // Actualiza la ruta del perfil.
    `${usuario.nombre}-${usuario.apellido}`, // Usa el nombre y apellido actuales.
    baseDatos.usuarios.filter((cuenta) => cuenta.id !== usuario.id) // Evita comparar con la misma cuenta.
  )

  if (contrasena) { // Cambia la contraseña solo si se envió una nueva.
    usuario.contrasena = contrasena // Guarda la nueva contraseña.
  }

  guardarBaseDatos(baseDatos) // Persiste la cuenta actualizada.
  return res.status(200).json(usuarioPublico(usuario)) // Devuelve los datos sin contraseña.
})

app.get('/api/notas/:usuarioId', (req, res) => { // Devuelve las notas de una cuenta.
  const baseDatos = leerBaseDatos() // Carga usuarios y notas.
  const notas = baseDatos.notas.filter( // Selecciona las notas de la cuenta indicada.
    (nota) => nota.usuarioId === req.params.usuarioId
  )

  return res.status(200).json(notas) // Devuelve la lista de notas.
})

app.post('/api/notas', (req, res) => { // Crea una nota pendiente.
  const { usuarioId, titulo, descripcion } = req.body || {} // Lee el propietario y el contenido.

  if (!String(usuarioId || '').trim() || !String(titulo || '').trim()) { // Comprueba los campos obligatorios.
    return res.status(400).json({
      error: 'El usuario y el título de la nota son obligatorios.',
    }) // Informa que falta el usuario o el título.
  }

  const nuevaNota = { // Prepara el contenido de la nota.
    id: randomUUID(), // Asigna un identificador único.
    usuarioId, // Asocia la nota con su usuario.
    titulo: String(titulo).trim(), // Guarda el título sin espacios exteriores.
    descripcion: descripcion || '', // Guarda la descripción o un texto vacío.
    completada: false, // Marca la nota como pendiente.
    fecha: new Date().toLocaleDateString('es-MX'), // Guarda la fecha de creación.
  }
  const baseDatos = leerBaseDatos() // Carga la base actual.

  if (!baseDatos.usuarios.some((usuario) => usuario.id === usuarioId)) { // Comprueba que el usuario exista.
    return res.status(404).json({ error: 'Usuario no encontrado.' }) // Informa que no se encontró el usuario.
  }

  baseDatos.notas.push(nuevaNota) // Agrega la nota a la lista.
  guardarBaseDatos(baseDatos) // Persiste la nueva nota.

  return res.status(201).json(nuevaNota) // Devuelve la nota creada.
})

app.put('/api/notas/:id', (req, res) => { // Actualiza título, descripción o estado de una nota.
  const body = req.body || {} // Lee los cambios solicitados.
  const { titulo, descripcion, completada } = body // Obtiene los campos opcionales.
  const baseDatos = leerBaseDatos() // Carga la base actual.
  const nota = baseDatos.notas.find((elemento) => elemento.id === req.params.id) // Busca la nota solicitada.

  if (!nota) { // Comprueba que la nota exista.
    return res.status(404).json({ error: 'La nota no existe.' }) // Informa que no se encontró la nota.
  }

  if (Object.prototype.hasOwnProperty.call(body, 'titulo')) { // Comprueba si se solicitó cambiar el título.
    if (typeof titulo !== 'string' || titulo.trim().length === 0) { // Rechaza títulos vacíos.
      return res.status(400).json({
        error: 'El título de la nota no puede estar vacío.',
      }) // Informa que el título es obligatorio.
    }

    nota.titulo = titulo.trim() // Guarda el título sin espacios exteriores.
  }

  if (typeof descripcion === 'string') { // Comprueba si se envió una descripción.
    nota.descripcion = descripcion // Actualiza la descripción.
  }

  if (typeof completada === 'boolean') { // Comprueba si se envió el estado de finalización.
    nota.completada = completada // Guarda el estado recibido.
  }

  delete nota.imagenUrl // Elimina un campo de imagen heredado si existía en la nota.
  guardarBaseDatos(baseDatos) // Persiste la nota actualizada.
  return res.status(200).json(nota) // Devuelve la nota actualizada.
})

app.delete('/api/notas/:id', (req, res) => { // Elimina una nota.
  const baseDatos = leerBaseDatos() // Carga la base actual.
  const indice = baseDatos.notas.findIndex( // Busca la posición de la nota.
    (nota) => nota.id === req.params.id
  )

  if (indice === -1) { // Comprueba que se haya encontrado la nota.
    return res.status(404).json({ error: 'La nota no existe.' }) // Informa que no existe.
  }

  baseDatos.notas.splice(indice, 1) // Quita la nota de la lista.
  guardarBaseDatos(baseDatos) // Persiste la eliminación.
  return res.status(200).json({ mensaje: 'Nota eliminada' }) // Confirma la eliminación.
})

app.listen(PUERTO, () => { // Inicia el servidor en el puerto configurado.
  console.log(`API lista en http://localhost:${PUERTO}`) // Informa la dirección local de la API.
})
