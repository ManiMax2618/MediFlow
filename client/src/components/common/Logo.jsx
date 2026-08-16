import { FaHospital } from "react-icons/fa";

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="bg-blue-600 p-2.5 rounded-xl text-white">
        <FaHospital size={20} />
      </div>

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          MediFlow
        </h1>

        <p className="text-sm text-gray-500">
          Hospital Management System
        </p>
      </div>
    </div>
  );
}

export default Logo;