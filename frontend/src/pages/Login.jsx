import { useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { assets } from "../assets/assets";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {

    const navigate = useNavigate();
    const { saveLogin } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const data = await api("/auth/login", {
                method: "POST",
                body: { email, password },
            });

                        if (data.user.role !== 'candidate') {
                throw new Error("Administrators must use the admin portal.");
            }
            saveLogin(data);
            navigate("/dashboard");

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center w-full bg-[#f1efef] py-15">
            <div className="flex flex-col items-center justify-center bg-white shadow-md px-5 py-10 rounded-md">
                <div className="pb-5">
                    <img className="w-25" src={assets.pu_logo} alt="PU Logo" />
                </div>

                <div className="flex flex-col items-center justify-center pb-5">
                    <p className="text-2xl font-medium text-[#14275E]">Sign In</p>
                    <p className="text-sm text-gray-500">Please enter your credentials below to login</p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col items-center justify-center gap-3 pb-5">

                    <input
                        type="email"
                        placeholder="Username (Email)"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="border border-gray-300 px-15 py-2 rounded-md outline-none focus:border-[#14275E] transition-colors"
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="border border-gray-300 px-15 py-2 rounded-md outline-none focus:border-[#14275E] transition-colors"
                    />

                    {error && <p className="text-sm text-red-500">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-[#14275E] text-white w-full px-15 py-2 rounded-md shadow-sm hover:bg-[#1c3478] hover:shadow-md transition-all duration-200 disabled:opacity-60"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <hr className="w-full border-gray-200 mb-4" />

                <p className="text-sm text-gray-500">
                    Don't have an account? <span className="underline text-blue-600 cursor-pointer"><Link to="/sign-up">Sign up!</Link></span>
                </p>
            </div>
        </div>
    )
}

export default Login;
