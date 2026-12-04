import Contexto from "./Contexto"; // Importa el contexto de la aplicación.
import { useReducer } from "react"; // Importa el hook que administra el estado global.
import MiReducer from "./MiReducer"; // Importa la función que actualiza el estado.
import type from "./type"; // Importa los tipos de acciones disponibles.

const Provider = ({ children }) => { // Recibe las vistas que usarán el estado global.
    const [estado, dispatch] = useReducer(MiReducer, { conectado: false, usuario: null }); // Inicia el estado de sesión.

    const login = (sesion) => { // Envía la acción para guardar el usuario activo.
        dispatch({
            type: type.login, // Indica que se inicia sesión.
            datos: sesion // Entrega los datos del usuario al reducer.
        });
    }

    const cerrar_sesion = () => { // Envía la acción para cerrar la sesión.
        dispatch({
            type: type.logout, // Indica que se cierra sesión.
            datos: null // No envía datos de usuario al cerrar sesión.
        });
    }

    return ( // Comparte estado y acciones con las vistas descendientes.
        <Contexto.Provider value={{ ...estado, login, cerrar_sesion }}> {/* Expone la conexión, el usuario y las acciones. */}
            {children} {/* Renderiza la vista recibida por el proveedor. */}
        </Contexto.Provider>
    )
}

export default Provider; // Exporta el proveedor para envolver la aplicación.