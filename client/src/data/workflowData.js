import {
  FaUserInjured,
  FaUserMd,
  FaCalendarCheck,
  FaNotesMedical,
  FaFileInvoiceDollar,
  FaChartBar,
} from "react-icons/fa";

const workflowData = [
  {
    step: "01",
    title: "Patient Registration",
    description:
      "Register patients and securely store their personal information.",
    icon: FaUserInjured,
    color: "bg-blue-100 text-blue-600",
  },
  {
    step: "02",
    title: "Doctor Assignment",
    description:
      "Assign the appropriate doctor based on specialization and availability.",
    icon: FaUserMd,
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    step: "03",
    title: "Appointment Booking",
    description:
      "Schedule appointments quickly with real-time availability.",
    icon: FaCalendarCheck,
    color: "bg-orange-100 text-orange-600",
  },
  {
    step: "04",
    title: "Medical Records",
    description:
      "Store diagnoses, prescriptions and complete patient history.",
    icon: FaNotesMedical,
    color: "bg-purple-100 text-purple-600",
  },
  {
    step: "05",
    title: "Billing & Payments",
    description:
      "Generate invoices, collect payments and manage billing securely.",
    icon: FaFileInvoiceDollar,
    color: "bg-rose-100 text-rose-600",
  },
  {
    step: "06",
    title: "Reports & Analytics",
    description:
      "Track hospital performance through detailed reports and insights.",
    icon: FaChartBar,
    color: "bg-cyan-100 text-cyan-600",
  },
];

export default workflowData;