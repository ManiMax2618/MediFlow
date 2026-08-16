import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import { toast } from "react-hot-toast";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import AddPatientModal from "../../components/patients/AddPatientModal";
import EditPatientModal from "../../components/patients/EditPatientModal";
import PatientStats from "../../components/patients/PatientStats";
import PatientTable from "../../components/patients/PatientTable";
import PatientCard from "../../components/patients/PatientCard";
import PatientSearch from "../../components/patients/PatientSearch";
import ConfirmModal from "../../components/common/ConfirmModal";

import {
  getPatients,
  deletePatient,
} from "../../services/patientService";

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Add Modal
  const [openAddModal, setOpenAddModal] = useState(false);

  // Edit Modal
  const [openEditModal, setOpenEditModal] = useState(false);

  // Delete Modal
  const [openDeleteModal, setOpenDeleteModal] = useState(false);

  const [selectedPatient, setSelectedPatient] = useState(null);

  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchPatients = async () => {
    try {
      const data = await getPatients();
      setPatients(data.patients);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  // Search
  const filteredPatients = patients.filter((patient) => {
    const search = searchTerm.toLowerCase();

    return (
      patient.fullName.toLowerCase().includes(search) ||
      patient.email.toLowerCase().includes(search) ||
      patient.phone.includes(search)
    );
  });

  // Edit
  const handleEdit = (patient) => {
    setSelectedPatient(patient);
    setOpenEditModal(true);
  };

  // Delete
  const handleDelete = (patient) => {
    setSelectedPatient(patient);
    setOpenDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      setDeleteLoading(true);

      const response = await deletePatient(selectedPatient._id);

      toast.success(response.message);

      setOpenDeleteModal(false);
      setSelectedPatient(null);

      fetchPatients();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete patient"
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <p className="text-lg text-slate-600">
            Loading patients...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Patients
            </h1>

            <p className="text-slate-500 mt-1">
              Manage all registered patients
            </p>
          </div>

          <button
            onClick={() => setOpenAddModal(true)}
            className="
              flex
              items-center
              justify-center
              gap-2
              bg-blue-600
              hover:bg-blue-700
              text-white
              px-5
              py-3
              rounded-xl
              font-semibold
              transition
            "
          >
            <FaPlus />
            Add Patient
          </button>

        </div>

        {/* Search */}
        <PatientSearch
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        {/* Statistics */}
        <PatientStats
          patients={filteredPatients}
        />

        {/* Desktop Table */}
        <PatientTable
          patients={filteredPatients}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        {/* Mobile Cards */}
        <PatientCard
          patients={filteredPatients}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        {/* Add Modal */}
        <AddPatientModal
          open={openAddModal}
          onClose={() => setOpenAddModal(false)}
          onSuccess={fetchPatients}
        />

        {/* Edit Modal */}
        <EditPatientModal
          open={openEditModal}
          patient={selectedPatient}
          onClose={() => {
            setOpenEditModal(false);
            setSelectedPatient(null);
          }}
          onSuccess={fetchPatients}
        />

        {/* Delete Modal */}
        <ConfirmModal
          open={openDeleteModal}
          title="Delete Patient"
          message={`Are you sure you want to delete "${selectedPatient?.fullName}"?`}
          confirmText="Delete"
          cancelText="Cancel"
          loading={deleteLoading}
          onConfirm={confirmDelete}
          onClose={() => {
            setOpenDeleteModal(false);
            setSelectedPatient(null);
          }}
        />

      </div>
    </DashboardLayout>
  );
}