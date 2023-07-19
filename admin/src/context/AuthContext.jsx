import { createContext, useContext, useEffect, useState } from "react";
import api from '../api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({children}) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const checkAuth = async () => {
            const token = localStorage.getItem('adminToken');

            if(!token){
                setLoading(false);
                return;
            }

            try {
                const { data } = await api.get('/auth/me');
                if(data.role === 'admin') {
                    setUser(data);
                } else {
                    localStorage.removeItem('adminToken');
                }

            } catch (error) {
                localStorage.removeItem('adminToken');
            }

           setLoading(false);
        };

        checkAuth();
    }, []);

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', {email, password});

        if(data.user.role !== 'admin'){
            throw new Error('Admins only!');
        }

        localStorage.setItem('adminToken', data.token);
        setUser(data.user);
    };

    const logout = () => {
        localStorage.removeItem('adminToken');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{user, loading, login, logout}} >
            {children}
        </AuthContext.Provider>
    )
};

export const useAuth = () => {
    return useContext(AuthContext);
};