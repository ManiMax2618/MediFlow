import { useState } from "react";

import Sidebar from "./Sidebar";
import MobileSidebar from "./MobileSidebar";
import Navbar from "./Navbar";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100">

      {/* =================================
          DESKTOP SIDEBAR
      ================================= */}
      <aside
        className="
          hidden
          lg:block
          fixed
          top-0
          left-0
          bottom-0
          w-[280px]
          z-50
          bg-white
          border-r
          border-slate-200
        "
      >
        <Sidebar />
      </aside>


      {/* =================================
          MOBILE SIDEBAR
      ================================= */}
      <MobileSidebar
        open={sidebarOpen}
        setOpen={setSidebarOpen}
      />


      {/* =================================
          FIXED NAVBAR
      ================================= */}
      <header
        className="
          fixed
          top-0
          right-0
          left-0
          lg:left-[280px]
          h-[108px]
          z-40
          bg-white
          border-b
          border-slate-200
        "
      >
        <Navbar setSidebarOpen={setSidebarOpen} />
      </header>


      {/* =================================
          MAIN CONTENT
      ================================= */}
      <main
        className="
          min-h-screen
          lg:ml-[280px]
          pt-[108px]
        "
      >
        <div
          className="
            w-full
            p-4
            sm:p-6
            lg:p-10
          "
        >
          {children}
        </div>
      </main>

    </div>
  );
}