import {
  FaHome,
  FaUserInjured,
  FaUserMd,
  FaCalendarCheck,
  FaFileInvoiceDollar,
  FaFileMedical,
  FaCog,
  FaSignOutAlt,
  FaTimes,
  FaHospital,
} from "react-icons/fa";

import { NavLink, useNavigate } from "react-router-dom";

export default function MobileSidebar({ open, setOpen }) {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("managementUser");

    navigate("/login");
  };

  const menuItems = [
    {
      name: "Dashboard",
      icon: <FaHome />,
      path: "/dashboard",
    },
    {
      name: "Patients",
      icon: <FaUserInjured />,
      path: "/patients",
    },
    {
      name: "Doctors",
      icon: <FaUserMd />,
      path: "/doctors",
    },
    {
      name: "Appointments",
      icon: <FaCalendarCheck />,
      path: "/appointments",
    },
    {
      name: "Billing",
      icon: <FaFileInvoiceDollar />,
      path: "/billing",
    },
    {
      name: "Medical Records",
      icon: <FaFileMedical />,
      path: "/records",
    },
    {
      name: "Settings",
      icon: <FaCog />,
      path: "/settings",
    },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 transition ${
          open ? "block" : "hidden"
        } lg:hidden`}
      />

      {/* Mobile Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-72 bg-white flex flex-col shadow-xl transform transition-transform duration-300 lg:hidden ${
          open
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <FaHospital size={20} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                MediFlow
              </h1>

              <p className="text-xs text-slate-500">
                Management Portal
              </p>
            </div>

          </div>

          <button
            onClick={() => setOpen(false)}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
          >
            <FaTimes size={18} />
          </button>

        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 overflow-y-auto">

          <p className="px-3 mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>

          <div className="space-y-1.5">

            {menuItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                    isActive
                      ? "bg-blue-50 text-blue-600 font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
                  }`
                }
              >
                <span className="text-lg">
                  {item.icon}
                </span>

                <span className="text-sm">
                  {item.name}
                </span>
              </NavLink>
            ))}

          </div>

        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-200">

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition font-medium"
          >
            <FaSignOutAlt />

            <span>
              Logout
            </span>
          </button>

        </div>

      </aside>
    </>
  );
}