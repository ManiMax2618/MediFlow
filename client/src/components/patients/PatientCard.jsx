import { FaEdit, FaTrash } from "react-icons/fa";

export default function PatientCard({
  patients,
  onEdit,
  onDelete,
}) {
  if (patients.length === 0) {
    return (
      <div className="lg:hidden bg-white rounded-2xl shadow p-8 text-center">
        <h2 className="text-xl font-semibold text-slate-700">
          No patients found
        </h2>

        <p className="text-slate-500 mt-2">
          Try searching with a different name, email or phone number.
        </p>
      </div>
    );
  }

  return (
    <div className="lg:hidden space-y-4">
      {patients.map((patient) => (
        <div
          key={patient._id}
          className="bg-white rounded-2xl shadow p-5"
        >
          <h2 className="text-lg font-bold text-slate-800">
            {patient.fullName}
          </h2>

          <p className="text-slate-500 mt-2">
            {patient.email}
          </p>

          <p className="mt-2">
            📞 {patient.phone}
          </p>

          <p className="mt-1">
            👤 {patient.gender}
          </p>

          <p className="mt-1">
            🩸 {patient.bloodGroup || "-"}
          </p>

          {/* Actions */}
          <div className="flex gap-3 mt-5">

            <button
              onClick={() => onEdit(patient)}
              className="flex-1 bg-yellow-100 text-yellow-700 py-2 rounded-xl hover:bg-yellow-200 transition"
            >
              <FaEdit className="inline mr-2" />
              Edit
            </button>

            <button
              onClick={() => onDelete(patient)}
              className="flex-1 bg-red-100 text-red-700 py-2 rounded-xl hover:bg-red-200 transition"
            >
              <FaTrash className="inline mr-2" />
              Delete
            </button>

          </div>

        </div>
      ))}
    </div>
  );
}