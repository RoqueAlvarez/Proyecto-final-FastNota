import type from "./type"; 
const MiReducer = (estado = {}, accion) => { 
    switch (accion.type) { 
        case type.login: { 
            return {
                conectado: true, 
                usuario: accion.datos 
            }
        }
        case type.logout: { 
            return {
                conectado: false, 
                usuario: null 
            }
        }
        default: {
            return estado; 
        }
    }
}
export default MiReducer; 