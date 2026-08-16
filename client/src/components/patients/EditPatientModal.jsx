import { useState } from "react";
import { toast } from "react-hot-toast";

import Modal from "../common/Modal";
import PatientForm from "./PatientForm";
import { updatePatient } from "../../services/patientService";

export default function EditPatientModal({
  open,
  onClose,
  patient,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    try {
      setLoading(true);

      const response = await updatePatient(
        patient._id,
        formData
      );

      toast.success(response.message);

      onSuccess();

      onClose();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update patient"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!patient) return null;

  return (
    <Modal
      open={open}
      title="Edit Patient"
      onClose={onClose}
    >
      <PatientForm
        defaultValues={{
            ...patient,
            password: "",
            dateOfBirth: patient.dateOfBirth
            ? patient.dateOfBirth.split("T")[0]
            : "",
        }}
        onSubmit={handleSubmit}
        loading={loading}
        />
    </Modal>
  );
}