import { Link } from "react-router-dom";
import {
  FaHospital,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
} from "react-icons/fa";

export default function LandingFooter() {
  return (
    <footer className="bg-slate-900 text-white">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div>
            <Link
              to="/"
              className="flex items-center gap-3"
            >
              <div
                className="
                  w-11
                  h-11
                  rounded-xl
                  bg-blue-600
                  flex
                  items-center
                  justify-center
                  text-white
                "
              >
                <FaHospital />
              </div>

              <div>
                <h2 className="text-2xl font-bold">
                  MediFlow
                </h2>

                <p className="text-xs text-slate-400">
                  Healthcare Management
                </p>
              </div>
            </Link>

            <p className="mt-6 text-slate-400 leading-7 max-w-sm">
              A modern healthcare management platform designed to
              simplify hospital operations and improve patient care.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-6">
              Quick Links
            </h3>

            <div className="flex flex-col gap-4">
              <a
                href="#home"
                className="text-slate-400 hover:text-white transition"
              >
                Home
              </a>

              <a
                href="#features"
                className="text-slate-400 hover:text-white transition"
              >
                Features
              </a>

              <a
                href="#services"
                className="text-slate-400 hover:text-white transition"
              >
                Services
              </a>

              <a
                href="#contact"
                className="text-slate-400 hover:text-white transition"
              >
                Contact
              </a>
            </div>
          </div>

          {/* Portals */}
          <div>
            <h3 className="text-lg font-semibold mb-6">
              Portals
            </h3>

            <div className="flex flex-col gap-4">
              <Link
                to="/patient/login"
                className="text-slate-400 hover:text-white transition"
              >
                Patient Portal
              </Link>

              <Link
                to="/login"
                className="text-slate-400 hover:text-white transition"
              >
                Management Portal
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-6">
              Contact Us
            </h3>

            <div className="flex flex-col gap-5">

              <div className="flex items-start gap-3">
                <FaEnvelope className="mt-1 text-blue-500" />

                <span className="text-slate-400">
                  support@mediflow.com
                </span>
              </div>

              <div className="flex items-start gap-3">
                <FaPhone className="mt-1 text-blue-500" />

                <span className="text-slate-400">
                  +91 98765 43210
                </span>
              </div>

              <div className="flex items-start gap-3">
                <FaMapMarkerAlt className="mt-1 text-blue-500" />

                <span className="text-slate-400">
                  Hyderabad, India
                </span>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800">
        <div
          className="
            max-w-7xl
            mx-auto
            px-6
            lg:px-8
            py-6
            flex
            flex-col
            sm:flex-row
            items-center
            justify-between
            gap-4
            text-center
            sm:text-left
          "
        >
          <p className="text-sm text-slate-500">
            © 2026 MediFlow. All rights reserved.
          </p>

          <p className="text-sm text-slate-500">
            Secure • Modern • Built for Healthcare
          </p>
        </div>
      </div>
    </footer>
  );
}