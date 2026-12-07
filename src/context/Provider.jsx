import Contexto from "./Contexto"; 
import { useReducer } from "react"; 
import MiReducer from "./MiReducer"; 
import type from "./type"; 

const Provider = ({ children }) => { 
    const [estado, dispatch] = useReducer(MiReducer, { conectado: false, usuario: null }); 

    const login = (sesion) => { 
        dispatch({
            type: type.login, 
            datos: sesion 
        });
    }

    const cerrar_sesion = () => { 
        dispatch({
            type: type.logout, 
            datos: null 
        });
    }

    return ( 
        <Contexto.Provider value={{ ...estado, login, cerrar_sesion }}> 
            {children} 
        </Contexto.Provider>
    )
}

export default Provider; 