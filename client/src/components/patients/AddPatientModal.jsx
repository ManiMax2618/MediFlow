import { useState } from "react";
import { toast } from "react-hot-toast";

import Modal from "../common/Modal";
import PatientForm from "./PatientForm";
import { addPatient } from "../../services/patientService";

export default function AddPatientModal({
  open,
  onClose,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    try {
      setLoading(true);

      const response = await addPatient(formData);

      toast.success(response.message);

      onSuccess();

      onClose();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to add patient"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Add Patient"
      onClose={onClose}
    >
      <PatientForm
        onSubmit={handleSubmit}
        loading={loading}
      />
    </Modal>
  );
}