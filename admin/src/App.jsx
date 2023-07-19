import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuth } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Candidates from "./pages/Candidates.jsx";
import Branches from "./pages/Branches.jsx";
import SeatMatrix from "./pages/SeatMatrix.jsx";
import Counselling from "./pages/Counselling.jsx";

const App = () => {
    const { loading } = useAuth();

    if (loading) {
        return <p className="p-10">Loading...</p>;
    }

    return (
        <>
            <Toaster />

            <Routes>
                <Route path="/login" element={<Login />} />
                <Route element={<ProtectedRoute />}>
                    <Route element={<Layout />}>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/candidates" element={<Candidates />} />
                        <Route path="/branches" element={<Branches />} />
                        <Route path="/seat-matrix" element={<SeatMatrix />} />
                        <Route path="/counselling" element={<Counselling />} />
                    </Route>
                </Route>
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </>
    );
};

export default App;
