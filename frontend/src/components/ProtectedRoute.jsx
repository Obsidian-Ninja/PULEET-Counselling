import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const ProtectedRoute = () => {
    const {user} = useAuth();

    if(!user || user.role !== "candidate"){
        return <Navigate to="/login" replace />
    }

    return <Outlet />
};

export default ProtectedRoute;