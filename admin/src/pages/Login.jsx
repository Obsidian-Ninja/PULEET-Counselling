import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import { errorMessage } from "../api.js";
import { assets } from "../assets/assets.js";
import toast from "react-hot-toast";

const Login = () => {

    const { user, login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if(user){
        return <Navigate to="/" replace />;
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setSubmitting(true);

        try {
            await login(email, password);
            toast.success("Logged in! 🎉");
            navigate("/");
            
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex items-center justify-center w-full min-h-screen bg-[#f1efef] py-15">
            <form className="flex flex-col items-center bg-white shadow-md px-5 py-10 rounded-md"
            onSubmit={handleSubmit}
            >
                <img src={assets.pu_logo} alt="PU Logo" className="w-25 mb-5" />

                <div className="text-center mb-5">
                    <p className="text-2xl font-medium text-[#14275E]">
                        Admin Sign In
                    </p>
                    <p className="text-sm text-gray-500">
                        Please enter the admin credentials
                    </p>
                </div>

                <div className="flex flex-col gap-3 w-full">
                    <input type="email" 
                        placeholder="Admin Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full border border-gray-300 px-15 py-2 rounded-md outline-none focus:border-[#14275E] transition-colors"
                    />

                    <input type="password" 
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full border border-gray-300 px-15 py-2 rounded-md outline-none focus:border-[#14275E] transition-colors"
                    />

                    <button type="submit"
                        disabled={submitting}
                        className="bg-[#14275E] text-white w-full px-15 py-2 rounded-md shadow-sm hover:bg-[#1c3478] hover: shadow-md transition-all duration-200 disabled:opacity-60"
                    >
                        {submitting ? "Loggin in ..." : "Login"}
                    </button>
                </div>
            </form>
        </div>
    )
};

export default Login;