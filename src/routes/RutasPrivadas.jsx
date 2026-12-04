import { useContext } from "react"; // Importa el hook para leer el contexto.
import { Navigate } from "react-router-dom"; // Importa el componente que redirige.
import Contexto from "../context/Contexto.jsx"; // Importa los datos de sesión.

const RutasPrivadas = ({ children }) => { // Recibe la vista que requiere una sesión activa.
    const { usuario } = useContext(Contexto); // Obtiene el usuario activo desde el contexto.
    return usuario ? children : <Navigate to="/login" replace />; // Muestra la vista o redirige al acceso.
};

export default RutasPrivadas; // Exporta la protección para las rutas privadas.