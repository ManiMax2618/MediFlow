import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "../pages/landing/Landing";

// =========================
// Management Authentication
// =========================
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

// =========================
// Management Pages
// =========================
import Dashboard from "../pages/dashboard/Dashboard";
import Patients from "../pages/patients/Patients";
import Appointments from "../pages/appointments/Appointments";
import Billing from "../pages/billing/Billing";
import InvoiceDetails from "../pages/billing/InvoiceDetails";
import MedicalRecords from "../pages/records/MedicalRecords";
import Settings from "../pages/management/Settings";

// =========================
// Management Doctor Pages
// =========================
import Doctors from "../pages/doctors/Doctors";
import AddDoctor from "../pages/doctors/AddDoctor";
import EditDoctor from "../pages/doctors/EditDoctor";

// =========================
// Patient Pages
// =========================
import PatientLogin from "../pages/patient/PatientLogin";
import PatientRegister from "../pages/patient/PatientRegister";
import PatientDashboard from "../pages/patient/PatientDashboard";
import BookAppointment from "../pages/patient/BookAppointment";
import MyAppointments from "../pages/patient/MyAppointments";
import PatientMedicalRecords from "../pages/patient/MedicalRecords";
import Prescriptions from "../pages/patient/Prescriptions";
import PatientBilling from "../pages/patient/Billing";
import PatientInvoiceDetails from "../pages/patient/InvoiceDetails";
import PatientProfile from "../pages/patient/Profile";
import Notifications from "../pages/patient/Notifications";
import AppointmentDetails from "../pages/patient/AppointmentDetails";

// =========================
// Doctor Pages
// =========================
import DoctorLogin from "../pages/doctor/DoctorLogin";
import DoctorDashboard from "../pages/doctor/DoctorDashboard";
import DoctorProfile from "../pages/doctor/DoctorProfile";
import DoctorAppointments from "../pages/doctor/DoctorAppointments";
import PatientDetails from "../pages/doctor/PatientDetails";
import Consultation from "../pages/doctor/Consultation";
import PatientHistory from "../pages/doctor/PatientHistory";
import DoctorMedicalRecords from "../pages/doctor/MedicalRecords";
import DoctorNotifications from "../pages/doctor/Notifications";

// =========================
// Route Protection
// =========================
import ProtectedRoute from "./ProtectedRoute";
import PatientProtectedRoute from "./PatientProtectedRoute";
import DoctorProtectedRoute from "./DoctorProtectedRoute";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =========================
            Landing Page
        ========================== */}

        <Route
          path="/"
          element={<Landing />}
        />

        {/* =========================
            MANAGEMENT PORTAL
        ========================== */}

        {/* Management Login */}

        <Route
          path="/login"
          element={<Login />}
        />

        {/* Management Registration */}

        <Route
          path="/register"
          element={<Register />}
        />

        {/* =========================
            Management Dashboard
        ========================== */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* =========================
            Management Patients
        ========================== */}

        <Route
          path="/patients"
          element={
            <ProtectedRoute>
              <Patients />
            </ProtectedRoute>
          }
        />

        {/* =========================
            Management Doctors
        ========================== */}

        <Route
          path="/doctors"
          element={
            <ProtectedRoute>
              <Doctors />
            </ProtectedRoute>
          }
        />

        {/* Add Doctor */}

        <Route
          path="/doctors/add"
          element={
            <ProtectedRoute>
              <AddDoctor />
            </ProtectedRoute>
          }
        />

        {/* Edit Doctor */}

        <Route
          path="/doctors/edit/:id"
          element={
            <ProtectedRoute>
              <EditDoctor />
            </ProtectedRoute>
          }
        />

        {/* =========================
            Management Appointments
        ========================== */}

        <Route
          path="/appointments"
          element={
            <ProtectedRoute>
              <Appointments />
            </ProtectedRoute>
          }
        />

        {/* =========================
            Management Billing
        ========================== */}

        <Route
          path="/billing"
          element={
            <ProtectedRoute>
              <Billing />
            </ProtectedRoute>
          }
        />

        <Route
          path="/billing/:id"
          element={
            <ProtectedRoute>
              <InvoiceDetails />
            </ProtectedRoute>
          }
        />

        {/* =========================
            Management Medical Records
        ========================== */}

        <Route
          path="/records"
          element={
            <ProtectedRoute>
              <MedicalRecords />
            </ProtectedRoute>
          }
        />

        {/* // =========================
        // Management Settings
        // ========================= */}

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* =========================
            PATIENT PORTAL
        ========================== */}

        {/* Patient Login */}

        <Route
          path="/patient/login"
          element={<PatientLogin />}
        />

        {/* Patient Registration */}

        <Route
          path="/patient/register"
          element={<PatientRegister />}
        />

        {/* Patient Dashboard */}

        <Route
          path="/patient/dashboard"
          element={
            <PatientProtectedRoute>
              <PatientDashboard />
            </PatientProtectedRoute>
          }
        />

        {/* Patient Profile */}

        <Route
          path="/patient/profile"
          element={
            <PatientProtectedRoute>
              <PatientProfile />
            </PatientProtectedRoute>
          }
        />

        {/* Book Appointment */}

        <Route
          path="/patient/book-appointment"
          element={
            <PatientProtectedRoute>
              <BookAppointment />
            </PatientProtectedRoute>
          }
        />

        {/* Patient Appointments */}

        <Route
          path="/patient/appointments"
          element={
            <PatientProtectedRoute>
              <MyAppointments />
            </PatientProtectedRoute>
          }
        />

        <Route
          path="/patient/appointments/:id"
          element={
            <PatientProtectedRoute>
              <AppointmentDetails />
            </PatientProtectedRoute>
          }
        />

        {/* Patient Prescriptions */}

        <Route
          path="/patient/prescriptions"
          element={
            <PatientProtectedRoute>
              <Prescriptions />
            </PatientProtectedRoute>
          }
        />

        {/* Patient Medical Records */}

        <Route
          path="/patient/records"
          element={
            <PatientProtectedRoute>
              <PatientMedicalRecords />
            </PatientProtectedRoute>
          }
        />

        {/* Patient Notifications */}

        <Route
          path="/patient/notifications"
          element={
            <PatientProtectedRoute>
              <Notifications />
            </PatientProtectedRoute>
          }
        />

        {/* =========================
            Patient Billing
        ========================== */}

        <Route
          path="/patient/billing"
          element={
            <PatientProtectedRoute>
              <PatientBilling />
            </PatientProtectedRoute>
          }
        />

        <Route
          path="/patient/billing/:id"
          element={
            <PatientProtectedRoute>
              <PatientInvoiceDetails />
            </PatientProtectedRoute>
          }
        />

        {/* =========================
            DOCTOR PORTAL
        ========================== */}

        {/* Doctor Login */}

        <Route
          path="/doctor/login"
          element={<DoctorLogin />}
        />

        {/* Doctor Consultation */}

        <Route
          path="/doctor/consultation/:appointmentId"
          element={
            <DoctorProtectedRoute>
              <Consultation />
            </DoctorProtectedRoute>
          }
        />

        {/* Doctor Dashboard */}

        <Route
          path="/doctor/dashboard"
          element={
            <DoctorProtectedRoute>
              <DoctorDashboard />
            </DoctorProtectedRoute>
          }
        />

        {/* Doctor Profile */}

        <Route
          path="/doctor/profile"
          element={
            <DoctorProtectedRoute>
              <DoctorProfile />
            </DoctorProtectedRoute>
          }
        />

        {/* Doctor Appointments */}

        <Route
          path="/doctor/appointments"
          element={
            <DoctorProtectedRoute>
              <DoctorAppointments />
            </DoctorProtectedRoute>
          }
        />

        {/* Doctor Medical Records */}

        <Route
          path="/doctor/records"
          element={
            <DoctorProtectedRoute>
              <DoctorMedicalRecords />
            </DoctorProtectedRoute>
          }
        />

        {/* Doctor Notifications */}

        <Route
          path="/doctor/notifications"
          element={
            <DoctorProtectedRoute>
              <DoctorNotifications />
            </DoctorProtectedRoute>
          }
        />

        {/* Doctor Patient Details */}

        <Route
          path="/doctor/patient/:appointmentId"
          element={
            <DoctorProtectedRoute>
              <PatientDetails />
            </DoctorProtectedRoute>
          }
        />

        {/* Doctor Patient History */}

        <Route
          path="/doctor/patient/:patientId/history"
          element={
            <DoctorProtectedRoute>
              <PatientHistory />
            </DoctorProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;