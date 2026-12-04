import type from "./type"; // Importa los identificadores de las acciones.
const MiReducer = (estado = {}, accion) => { // Recibe el estado actual y la acción solicitada.
    switch (accion.type) { // Selecciona la actualización según el tipo de acción.
        case type.login: { // Guarda que el usuario inició sesión.
            return {
                conectado: true, // Indica que existe una sesión activa.
                usuario: accion.datos // Guarda los datos del usuario activo.
            }
        }
        case type.logout: { // Elimina el usuario del estado global.
            return {
                conectado: false, // Indica que no existe una sesión activa.
                usuario: null // Limpia los datos del usuario activo.
            }
        }
        default: {
            return estado; // Conserva el estado si la acción no está definida.
        }
    }
}
export default MiReducer; // Exporta el reducer para el proveedor global.