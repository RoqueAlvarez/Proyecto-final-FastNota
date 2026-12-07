import { HashRouter, Navigate, Route, Routes } from 'react-router-dom' 
import Inicio from './pages/home.jsx' 
import InicioSesion from './pages/login.jsx' 
import Registro from './pages/registro.jsx' 
import PaginaError from './pages/error.jsx' 
import Usuario from './pages/usuario.jsx' 
import EditarPerfil from './pages/EditarPerfil.jsx' 
import RutasPrivadas from './routes/RutasPrivadas.jsx' 
import RutasPublicas from './routes/RutasPublicas.jsx' 
import './App.css' 

const Aplicacion = () => { 
  return (
    <HashRouter> 
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} /> 
        <Route
          path="/home"
          element={
            <RutasPrivadas>
              <Inicio /> 
            </RutasPrivadas>
          }
        />
        <Route
          path="/login"
          element={
            <RutasPublicas>
              <InicioSesion /> 
            </RutasPublicas>
          }
        />
        <Route
          path="/registro"
          element={
            <RutasPublicas>
              <Registro /> 
            </RutasPublicas>
          }
        />
        <Route
          path="/usuario/:nombre"
          element={
            <RutasPrivadas>
              <Usuario /> 
            </RutasPrivadas>
          }
        />
        <Route
          path="/editar-perfil"
          element={
            <RutasPrivadas>
              <EditarPerfil /> 
            </RutasPrivadas>
          }
        />
        <Route path="/error" element={<PaginaError />} /> 
        <Route
          path="*"
          element={
            <Navigate
              to="/error"
              replace
              state={{ mensaje: 'La página solicitada no existe.' }}
            />
          }
        /> 
      </Routes>
    </HashRouter>
  )
}

export default Aplicacion 