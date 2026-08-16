import { FaSearch } from "react-icons/fa";

export default function PatientSearch({
  searchTerm,
  setSearchTerm,
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">

      <div className="flex items-center border border-slate-300 rounded-xl px-4 py-3 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100">

        <FaSearch className="text-slate-400" />

        <input
          type="text"
          placeholder="Search by name, email or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="ml-3 w-full outline-none bg-transparent"
        />

      </div>

    </div>
  );
}