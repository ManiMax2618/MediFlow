import {
  FaUserInjured,
  FaUserMd,
  FaCalendarAlt,
  FaChartLine,
} from "react-icons/fa";

const features = [
  {
    icon: <FaUserInjured />,
    title: "Patient Management",
    description:
      "Register, update and manage patient records securely with an intuitive interface.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: <FaUserMd />,
    title: "Doctor Management",
    description:
      "Manage doctor profiles, departments and schedules from one centralized dashboard.",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    icon: <FaCalendarAlt />,
    title: "Appointment Scheduling",
    description:
      "Book, track and manage appointments efficiently while reducing waiting time.",
    color: "bg-orange-100 text-orange-600",
  },
  {
    icon: <FaChartLine />,
    title: "Reports & Analytics",
    description:
      "Monitor hospital performance using real-time statistics and actionable insights.",
    color: "bg-purple-100 text-purple-600",
  },
];

export default function WhyChooseUs() {
  return (
    <section
      id="features"
      className="scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto">

          <span className="text-blue-600 font-semibold uppercase tracking-wider">
            Why Choose MediFlow
          </span>

          <h2 className="mt-4 text-4xl lg:text-5xl font-bold text-slate-900">
            Built for Modern Healthcare Management
          </h2>

          <p className="mt-6 text-lg text-slate-600 leading-8">
            MediFlow provides hospitals and clinics with a secure,
            efficient and user-friendly platform to manage patients,
            doctors and appointments in one place.
          </p>

        </div>

        {/* Feature Cards */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">

          {features.map((feature, index) => (

            <div
              key={index}
              className="
                bg-white
                rounded-3xl
                p-8
                border
                border-slate-200
                shadow-sm
                hover:shadow-xl
                hover:-translate-y-2
                transition-all
                duration-300
              "
            >

              <div
                className={`
                  w-16
                  h-16
                  rounded-2xl
                  flex
                  items-center
                  justify-center
                  text-3xl
                  ${feature.color}
                `}
              >
                {feature.icon}
              </div>

              <h3 className="mt-6 text-2xl font-bold text-slate-800">
                {feature.title}
              </h3>

              <p className="mt-4 text-slate-600 leading-7">
                {feature.description}
              </p>

            </div>

          ))}

        </div>

      </div>
    </section>
  );
}