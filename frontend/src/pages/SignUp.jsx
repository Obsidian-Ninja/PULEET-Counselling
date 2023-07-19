
import { useState } from "react";
import { assets } from "../assets/assets";
import { useNavigate, Link } from 'react-router-dom'
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

const SignUp = () => {

    const navigate = useNavigate();
    const { saveLogin } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if(password.length < 8) {
            return setError("Password must be atleast 8 characters long");
        }

        if(password !== confirm) {
            return setError("Passwords do not match");
        }

        setLoading(true);

        try {
            const data = await api("/auth/register", {
                method: "POST",
                body: { email, password },
            });
            saveLogin(data);
            navigate("/profile");
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center w-full bg-[#f1efef] py-15">
            <div className="flex flex-col items-center justify-center bg-white shadow-md px-5 py-10 rounded-md w-full max-w-md">
                <div className="pb-5">
                    <img className="w-25" src={assets.pu_logo} alt="PU Logo" />
                </div>

                <div className="flex flex-col items-center justify-center pb-5">
                    <p className="text-2xl font-medium text-[#14275E]">Create Account</p>
                    <p className="text-sm text-gray-500">You will fill in your details after creating your account</p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col w-full gap-3 pb-5">

                    <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required className="border border-gray-300 px-4 py-2 rounded-md outline-none focus:border-[#14275E]" />

                    <input type="password" placeholder="Create Password (min 8 characters)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className="border border-gray-300 px-4 py-2 rounded-md outline-none focus:border-[#14275E]" />

                    <input type="password" placeholder="Confirm Password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required className="border border-gray-300 px-4 py-2 rounded-md outline-none focus:border-[#14275E]" />

                    {error && <p className="text-sm text-red-500">{error}</p>}

                    <button type="submit" disabled={loading} className="bg-[#14275E] text-white w-full px-15 py-2 rounded-md shadow-sm hover:bg-[#1c3478] hover:shadow-md transition-all duration-200 disabled:opacity-60">
                        {loading ? "Creating account..." : "Sign Up"}
                    </button>

                </form>

                <hr className="w-full border-gray-200 mb-4" />

                <p className="text-sm text-gray-500">
                    Already have an account? <span className="underline text-blue-600 cursor-pointer"><Link to="/login">Sign in!</Link></span>
                </p>
            </div>
        </div>
    )
}

export default SignUp;
