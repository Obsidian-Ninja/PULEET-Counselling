import toast from "react-hot-toast";
import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { assets } from "../assets/assets";
import { NavLink } from "react-router-dom";

const links = [
    {to: "/", label: "Dashboard", end: true},
    { to: "/candidates", label: "Candidates" },
    { to: "/branches", label: "Branches" },
    { to: "/seat-matrix", label: "Seat Matrix" },
    { to: "/counselling", label: "Counselling" },
];

const Layout = () => {
    
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        toast.success("Logged out");
    };
    
    return (
        <div className="min-h-screen flex">
            <aside className="w-60 bg-[#14275E] text-white flex flex-col">
                <div className="flex flex-col items-center gap-2 py-6 border-b border-white/20">
                    <img src={assets.pu_logo} alt="PU Logo" className="w-16 bg-white rounded-full p-1" />
                    <p className="font-semibold">PULEET Admin</p>
                </div>

                <nav className="flex flex-col py-4">
                     {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.end}
                            className={({ isActive }) =>
                                `px-6 py-3 transition-colors ${
                                    isActive ? "bg-white/20 font-semibold" : "hover:bg-white/10"
                                }`
                            }
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </nav>
            </aside>

            <div className="flex-1 flex flex-col bg-[#f1efef]">
                <header className="flex items-center justify-end gap-4 bg-white shadow-sm px-6 py-3">
                    <span className="text-sm text-gray-600">{user.email}</span>

                    <button onClick={handleLogout}
                        className="text-white bg-[#14275E] px-4 py-1.5 rounded-md hover:bg-[#1c3478] transition-colors"
                    >
                        Logout
                    </button>
                </header>

                <main className="flex-1 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;