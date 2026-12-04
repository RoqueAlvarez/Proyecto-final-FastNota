import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom' // Importa los componentes de navegación.
import Inicio from './pages/home.jsx' // Importa la página principal de notas.
import InicioSesion from './pages/login.jsx' // Importa la página de acceso.
import Registro from './pages/registro.jsx' // Importa la página de registro.
import PaginaError from './pages/error.jsx' // Importa la página de error.
import Usuario from './pages/usuario.jsx' // Importa el perfil y las notas terminadas.
import EditarPerfil from './pages/EditarPerfil.jsx' // Importa el formulario de perfil.
import RutasPrivadas from './routes/RutasPrivadas.jsx' // Importa la protección para usuarios conectados.
import RutasPublicas from './routes/RutasPublicas.jsx' // Importa la protección para usuarios desconectados.
import './App.css' // Carga los estilos de la aplicación.

const Aplicacion = () => { // Define las rutas disponibles en FastNota.
  return (
    <BrowserRouter> {/* Habilita la navegación del navegador dentro de React. */}
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} /> {/* Redirige la ruta raíz al inicio. */}
        <Route
          path="/home"
          element={
            <RutasPrivadas>
              <Inicio /> {/* Muestra las notas solo con sesión activa. */}
            </RutasPrivadas>
          }
        />
        <Route
          path="/login"
          element={
            <RutasPublicas>
              <InicioSesion /> {/* Muestra el acceso solo sin sesión activa. */}
            </RutasPublicas>
          }
        />
        <Route
          path="/registro"
          element={
            <RutasPublicas>
              <Registro /> {/* Muestra el registro solo sin sesión activa. */}
            </RutasPublicas>
          }
        />
        <Route
          path="/usuario/:nombre"
          element={
            <RutasPrivadas>
              <Usuario /> {/* Protege el perfil con una sesión activa. */}
            </RutasPrivadas>
          }
        />
        <Route
          path="/editar-perfil"
          element={
            <RutasPrivadas>
              <EditarPerfil /> {/* Permite editar el perfil con sesión activa. */}
            </RutasPrivadas>
          }
        />
        <Route path="/error" element={<PaginaError />} /> {/* Muestra la página de error. */}
        <Route
          path="*"
          element={
            <Navigate
              to="/error"
              replace
              state={{ mensaje: 'La página solicitada no existe.' }}
            />
          }
        /> {/* Redirige rutas desconocidas a la página de error. */}
      </Routes>
    </BrowserRouter>
  )
}

export default Aplicacion // Exporta la aplicación con sus rutas.