import {
  FaUserInjured,
  FaUserMd,
  FaCalendarCheck,
  FaRupeeSign,
} from "react-icons/fa";

import DashboardCard from "./DashboardCard";
import RevenueChart from "./RevenueChart";
import ActivityList from "./ActivityList";

export default function HeroDashboard() {
  return (
    <div
      className="
        w-full
        max-w-xl
        bg-slate-50
        rounded-3xl
        border
        border-slate-200
        shadow-2xl
        p-6
        space-y-6
      "
    >
      {/* Dashboard Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            MediFlow Dashboard
          </h2>

          <p className="text-sm text-slate-500">
            Hospital Overview
          </p>
        </div>

        <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">

        <DashboardCard
          title="Patients"
          value="1,542"
          icon={<FaUserInjured />}
          color="bg-blue-500"
        />

        <DashboardCard
          title="Doctors"
          value="62"
          icon={<FaUserMd />}
          color="bg-emerald-500"
        />

        <DashboardCard
          title="Appointments"
          value="348"
          icon={<FaCalendarCheck />}
          color="bg-orange-500"
        />

        <DashboardCard
          title="Revenue"
          value="₹12.5L"
          icon={<FaRupeeSign />}
          color="bg-purple-500"
        />

      </div>

      <RevenueChart />

      <ActivityList />

    </div>
  );
}