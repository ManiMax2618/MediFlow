import {
  FaHome,
  FaUserInjured,
  FaUserMd,
  FaCalendarCheck,
  FaFileInvoiceDollar,
  FaFileMedical,
  FaCog,
  FaSignOutAlt,
  FaHospital,
} from "react-icons/fa";

import { NavLink, useNavigate } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("managementToken");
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
    <div className="h-full w-full flex flex-col bg-white">

      {/* =================================
          LOGO
      ================================= */}
      <div className="px-5 py-6 border-b border-slate-200">

        <div className="flex items-center gap-3">

          {/* Logo */}
          <div
            className="
              w-12
              h-12
              flex-shrink-0
              rounded-xl
              bg-blue-600
              text-white
              flex
              items-center
              justify-center
              shadow-sm
            "
          >
            <FaHospital size={22} />
          </div>

          {/* Brand */}
          <div className="min-w-0">

            <h1
              className="
                text-2xl
                font-bold
                text-slate-900
                leading-tight
              "
            >
              MediFlow
            </h1>

            <p className="text-xs text-slate-500 mt-0.5">
              Management Portal
            </p>

          </div>

        </div>

      </div>


      {/* =================================
          NAVIGATION
      ================================= */}
      <nav
        className="
          flex-1
          px-4
          py-6
          overflow-y-auto
        "
      >

        <p
          className="
            px-3
            mb-3
            text-xs
            font-semibold
            uppercase
            tracking-wider
            text-slate-400
          "
        >
          Main Menu
        </p>


        <div className="space-y-1.5">

          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `
                flex
                items-center
                gap-3
                px-4
                py-3
                rounded-xl
                transition-all
                duration-200
                ${
                  isActive
                    ? "bg-blue-50 text-blue-600 font-semibold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
                }
                `
              }
            >

              <span className="text-lg flex-shrink-0">
                {item.icon}
              </span>

              <span className="text-sm whitespace-nowrap">
                {item.name}
              </span>

            </NavLink>
          ))}

        </div>

      </nav>


      {/* =================================
          LOGOUT
      ================================= */}
      <div className="p-4 border-t border-slate-200">

        <button
          onClick={logout}
          className="
            w-full
            flex
            items-center
            gap-3
            px-4
            py-3
            rounded-xl
            text-red-500
            hover:bg-red-50
            transition
            font-medium
          "
        >

          <FaSignOutAlt />

          <span>
            Logout
          </span>

        </button>

      </div>

    </div>
  );
}