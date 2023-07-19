import { useAuth } from "../context/AuthContext.jsx";
import { Outlet,Navigate } from "react-router-dom";

const ProtectedRoute = () => {
    const { user } = useAuth();
    
    if(!user){
        return <Navigate to="/login" replace />
    }

    return <Outlet />
};

export default ProtectedRoute;