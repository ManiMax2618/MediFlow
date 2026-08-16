import { FaEdit, FaTrash } from "react-icons/fa";

export default function PatientTable({
  patients,
  onEdit,
  onDelete,
}) {
  return (
    <div className="hidden lg:block bg-white rounded-2xl shadow overflow-hidden">

      <table className="w-full">

        <thead className="bg-slate-100">
          <tr>
            <th className="text-left p-4">Name</th>
            <th className="text-left p-4">Email</th>
            <th className="text-left p-4">Phone</th>
            <th className="text-left p-4">Gender</th>
            <th className="text-left p-4">Blood Group</th>
            <th className="text-center p-4">Actions</th>
          </tr>
        </thead>

        <tbody>

          {patients.length > 0 ? (

            patients.map((patient) => (

              <tr
                key={patient._id}
                className="border-t hover:bg-slate-50 transition"
              >

                <td className="p-4 font-medium">
                  {patient.fullName}
                </td>

                <td className="p-4">
                  {patient.email}
                </td>

                <td className="p-4">
                  {patient.phone}
                </td>

                <td className="p-4">
                  {patient.gender}
                </td>

                <td className="p-4">
                  {patient.bloodGroup || "-"}
                </td>

                <td className="p-4">

                  <div className="flex justify-center gap-3">

                    {/* Edit */}
                    <button
                      onClick={() => onEdit(patient)}
                      className="
                        bg-yellow-100
                        text-yellow-700
                        p-2
                        rounded-lg
                        hover:bg-yellow-200
                        transition
                      "
                      title="Edit Patient"
                    >
                      <FaEdit />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => onDelete(patient)}
                      className="
                        bg-red-100
                        text-red-700
                        p-2
                        rounded-lg
                        hover:bg-red-200
                        transition
                      "
                      title="Delete Patient"
                    >
                      <FaTrash />
                    </button>

                  </div>

                </td>

              </tr>

            ))

          ) : (

            <tr>

              <td
                colSpan="6"
                className="text-center py-12 text-slate-500"
              >
                No patients found.
              </td>

            </tr>

          )}

        </tbody>

      </table>

    </div>
  );
}