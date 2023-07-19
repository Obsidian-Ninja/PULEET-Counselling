import { useState, useContext } from "react";
import { createContext } from "react";

const AuthContext = createContext(null);

const readUser = () => {
    try {
        if(!localStorage.getItem('token')){
            return null;
        }

        return JSON.parse(localStorage.getItem('user'));
    } catch (error) {
        return null;
    }
};

export const AuthProvider = ({children}) => {
    const [user, setUser] = useState(readUser);

    const saveLogin = (data) => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
    };

    const logout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{user, saveLogin, logout}}>
            {children}
        </AuthContext.Provider>
    )
};

export const useAuth = () => useContext(AuthContext);