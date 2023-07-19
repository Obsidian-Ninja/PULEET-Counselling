import { Route, Routes } from "react-router-dom";
import Footer from "./components/Footer.jsx";
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Login from "./pages/Login.jsx";
import Registration from "./pages/Registration.jsx";
import { Toaster } from 'react-hot-toast'
import HyperlinkPolicy from "./pages/HyperlinkPolicy.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import CopyrightPolicy from "./pages/CopyrightPolicy.jsx";
import TermsAndConditions from "./pages/TermsAndConditions.jsx";
import NotFound from "./pages/NotFound.jsx";
import SignUp from "./pages/SignUp.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Documents from "./pages/Document.jsx";
import Result from "./pages/Result.jsx";
import Profile from "./pages/Profile.jsx";
import Preferences from "./pages/Preferences.jsx";

const App = () => {
    return (
        <div className="min-h-screen flex flex-col">
            <Toaster />
            <Navbar />
            <main className="flex-1">
                <Routes>
                <Route path="/" element={<Home />}/>
                <Route path="/about" element={<About />}/>
                <Route path="/contact-us" element={<Contact />}/>
                <Route path="/login" element={<Login />}/>
                <Route path="/sign-up" element={<SignUp />}/>
                <Route path="/registration" element={<Registration />}/>
                <Route path="/hyperlink-policy" element={<HyperlinkPolicy />}/>
                <Route path="/privacy-policy" element={<PrivacyPolicy />}/>
                <Route path="/copyright-policy" element={<CopyrightPolicy />}/>
                <Route path="/terms-and-conditions" element={<TermsAndConditions />}/>
                <Route element={<ProtectedRoute />}>
                    <Route path="/documents" element={<Documents />} />
                    <Route path="/result" element={<Result />} />
                    <Route path="/dashboard" element={<Dashboard />}/>
                    <Route path="/profile" element={<Profile />}/>
                    <Route path="/preferences" element={< Preferences/>} />
                </Route>
                <Route path="/*" element={<NotFound />}/>
            </Routes>
            </main>
            <Footer />
        </div>
    )
}

export default App;