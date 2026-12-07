import { useContext } from "react"; 
import { Navigate } from "react-router-dom"; 
import Contexto from "../context/Contexto.jsx"; 

const RutasPublicas = ({ children }) => { 
    const { usuario } = useContext(Contexto); 
    return !usuario ? children : <Navigate to="/home" replace />; 
};

export default RutasPublicas; 