import {
  FaUsers,
  FaMale,
  FaFemale,
  FaTint,
} from "react-icons/fa";

export default function PatientStats({ patients }) {
  const totalPatients = patients.length;

  const malePatients = patients.filter(
    (patient) => patient.gender?.toLowerCase() === "male"
  ).length;

  const femalePatients = patients.filter(
    (patient) => patient.gender?.toLowerCase() === "female"
  ).length;

  const bloodGroups = new Set(
    patients.map((patient) => patient.bloodGroup)
  ).size;

  const stats = [
    {
      title: "Total Patients",
      value: totalPatients,
      icon: <FaUsers />,
      color: "bg-blue-500",
    },
    {
      title: "Male",
      value: malePatients,
      icon: <FaMale />,
      color: "bg-green-500",
    },
    {
      title: "Female",
      value: femalePatients,
      icon: <FaFemale />,
      color: "bg-pink-500",
    },
    {
      title: "Blood Groups",
      value: bloodGroups,
      icon: <FaTint />,
      color: "bg-red-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
      {stats.map((item) => (
        <div
          key={item.title}
          className="bg-white rounded-2xl shadow-sm p-6 flex items-center justify-between"
        >
          <div>
            <p className="text-slate-500 text-sm">
              {item.title}
            </p>

            <h2 className="text-3xl font-bold mt-2 text-slate-800">
              {item.value}
            </h2>
          </div>

          <div
            className={`${item.color} w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl`}
          >
            {item.icon}
          </div>
        </div>
      ))}
    </div>
  );
}