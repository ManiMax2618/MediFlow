import {
  FaUserInjured,
  FaUserMd,
  FaCalendarCheck,
  FaNotesMedical,
  FaFileInvoiceDollar,
  FaChartLine,
} from "react-icons/fa";

const modulesData = [
  {
    title: "Patient Management",
    description:
      "Manage patient registration, profiles, medical history and records securely.",
    icon: FaUserInjured,
    color: "text-blue-600",
    bg: "bg-blue-100",
    features: [
      "Patient Registration",
      "Edit Patient",
      "Search Patient",
    ],
  },

  {
    title: "Doctor Management",
    description:
      "Manage doctor profiles, departments, schedules and availability.",
    icon: FaUserMd,
    color: "text-emerald-600",
    bg: "bg-emerald-100",
    features: [
      "Doctor Profiles",
      "Departments",
      "Availability",
    ],
  },

  {
    title: "Appointments",
    description:
      "Book and manage appointments with real-time scheduling.",
    icon: FaCalendarCheck,
    color: "text-orange-600",
    bg: "bg-orange-100",
    features: [
      "Book Appointment",
      "Reschedule",
      "Status Tracking",
    ],
  },

  {
    title: "Medical Records",
    description:
      "Maintain patient diagnoses, prescriptions and visit history.",
    icon: FaNotesMedical,
    color: "text-purple-600",
    bg: "bg-purple-100",
    features: [
      "Diagnosis",
      "Prescription",
      "History",
    ],
  },

  {
    title: "Billing",
    description:
      "Generate invoices and manage payments efficiently.",
    icon: FaFileInvoiceDollar,
    color: "text-rose-600",
    bg: "bg-rose-100",
    features: [
      "Invoices",
      "Payments",
      "Receipts",
    ],
  },

  {
    title: "Reports",
    description:
      "Visualize hospital performance with analytics and reports.",
    icon: FaChartLine,
    color: "text-cyan-600",
    bg: "bg-cyan-100",
    features: [
      "Analytics",
      "Revenue",
      "Growth",
    ],
  },
];

export default modulesData;