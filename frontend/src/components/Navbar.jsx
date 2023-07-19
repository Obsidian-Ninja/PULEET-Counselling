import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { assets, latest_news } from "../assets/assets.js";

const Navbar = () => {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="relative w-full z-50 bg-white">
            <div className="flex justify-end bg-[#F4F5F7] px-5 py-1">
                <a href="https://chandigarh.gov.in/" target="_blank"><span className="text-[#1D4ED8]">Chandigarh Administration | Department of Higher Education</span></a>
            </div>
            <div className="relative flex flex-row items-center justify-center px-8 py-5">
                <div className="absolute left-8">
                    <Link to="/"><img src={assets.pu_logo} alt="PU Logo" className="w-30" /></Link>
                </div>
                <div className="flex flex-1 flex-col justify-center items-center">
                    <h1 className="font-bold text-3xl">पंजाब विश्वविद्यालय, चंडीगढ़</h1>
                    <h1 className="text-2xl">Panjab University, Chandigarh</h1>
                    <h1 className="text-xl">PULEET {new Date().getFullYear()}</h1>  
                </div>
            </div>
            <div className="bg-[#F4F5F7] py-2 flex flex-row items-center justify-center gap-10">
                <Link to="/" className="relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-current after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100">Home</Link>
                <Link to="/registration" className="relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-current after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100">Online Registration</Link>
                <a href="/PDFs/puleet2023final.pdf" target="_blank" rel="noopener noreferrer" className="relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-current after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100">Prospectus</a>
                <a href="/PDFs/Final-Seat-Matrix-2023.pdf" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 whitespace-nowrap relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-current after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100">Seat Matrix <img src={assets.new_gif} alt="new gif" className="w-7"/> </a>
                <Link to="/contact-us" className="relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-current after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100">Contact Us</Link>
                {user ? (
                    <>
                        <Link to="/dashboard" className="font-semibold text-[#14275E]">My Dashboard</Link>
                        <button onClick={handleLogout} className="text-red-600 cursor-pointer">Logout</button>
                    </>
                ) : (
                    <Link to="/login" className="font-semibold text-[#14275E]">Login</Link>
                )}
            </div>
            <div className="flex flex-row items-center bg-[#14275E] px-2 py-1 gap-2">
                <span className="text-white font-semibold whitespace-nowrap">Latest News:</span>
                <marquee className="text-white flex-1">{latest_news}</marquee>
            </div>
        </div>
    )
}

export default Navbar;