import { createContext, useState } from "react";



export const UsuarioContext = createContext()
const UsuarioProvider = ({children}) => {
    
    const [usuario, setUsuario] = useState(null)
    // true en desarrollo , cambiar antes de desplegar
    const [logueado, setLogueado] = useState(true)
    return (
        <UsuarioContext.Provider
        value={{
            usuario,
            setUsuario,
            logueado,
            setLogueado
        }}
        >
            {children}
        </UsuarioContext.Provider>
    )
}

export default UsuarioProvider