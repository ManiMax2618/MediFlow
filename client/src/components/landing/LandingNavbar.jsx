import { useState } from "react";
import { Link } from "react-router-dom";
import { FaBars, FaTimes, FaHospital } from "react-icons/fa";

export default function LandingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md shadow-sm">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        <div className="flex items-center justify-between h-20">

          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-3"
          >
            <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center text-white">
              <FaHospital />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                MediFlow
              </h1>

              <p className="text-xs text-slate-500">
                Healthcare Management
              </p>
            </div>
          </Link>

          {/* Desktop Menu */}
          <nav className="hidden lg:flex items-center gap-8">

            <a href="#home" className="text-slate-600 hover:text-blue-600 transition">
              Home
            </a>

            <a href="#features" className="text-slate-600 hover:text-blue-600 transition">
              Features
            </a>

            <a href="#services" className="text-slate-600 hover:text-blue-600 transition">
              Services
            </a>

            <a href="#contact" className="text-slate-600 hover:text-blue-600 transition">
              Contact
            </a>

          </nav>

          {/* Desktop Buttons */}
          <div className="hidden lg:flex gap-4">

            <Link
              to="/patient/login"
              className="px-5 py-2.5 rounded-xl border border-blue-600 text-blue-600 hover:bg-blue-50 transition"
            >
              Patient Portal
            </Link>

            <Link
              to="/login"
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition"
            >
              Management Portal
            </Link>

          </div>

          {/* Mobile Toggle */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden text-2xl text-slate-700"
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>

        </div>

      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t">

          <nav className="flex flex-col p-6 gap-5">

            <a href="#home" onClick={() => setMenuOpen(false)}>
              Home
            </a>

            <a href="#features" onClick={() => setMenuOpen(false)}>
              Features
            </a>

            <a href="#services" onClick={() => setMenuOpen(false)}>
              Services
            </a>

            <a href="#contact" onClick={() => setMenuOpen(false)}>
              Contact
            </a>

            <Link
              to="/patient/login"
              className="text-center border border-blue-600 text-blue-600 rounded-xl py-3"
            >
              Patient Portal
            </Link>

            <Link
              to="/login"
              className="text-center bg-blue-600 text-white rounded-xl py-3"
            >
              Management Portal
            </Link>

          </nav>

        </div>
      )}
    </header>
  );
}