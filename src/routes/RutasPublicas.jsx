import { useContext } from "react"; // Importa el hook para leer el contexto.
import { Navigate } from "react-router-dom"; // Importa el componente que redirige.
import Contexto from "../context/Contexto.jsx"; // Importa los datos de sesión.

const RutasPublicas = ({ children }) => { // Recibe la vista pública que se debe mostrar.
    const { usuario } = useContext(Contexto); // Obtiene el usuario activo desde el contexto.
    return !usuario ? children : <Navigate to="/home" replace />; // Muestra la vista o redirige al inicio.
};

export default RutasPublicas; // Exporta la protección para las rutas públicas.