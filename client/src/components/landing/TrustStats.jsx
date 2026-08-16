import {
  FaUserInjured,
  FaUserMd,
  FaCalendarCheck,
  FaShieldAlt,
} from "react-icons/fa";

const stats = [
  {
    icon: <FaUserInjured />,
    value: "5,000+",
    label: "Patients Managed",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: <FaUserMd />,
    value: "120+",
    label: "Doctors",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    icon: <FaCalendarCheck />,
    value: "25,000+",
    label: "Appointments",
    color: "bg-orange-100 text-orange-600",
  },
  {
    icon: <FaShieldAlt />,
    value: "100%",
    label: "Secure Platform",
    color: "bg-purple-100 text-purple-600",
  },
];

export default function TrustStats() {
  return (
    <section
      className="
        pt-28
        pb-20
        bg-white
      "
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="
                bg-slate-50
                rounded-3xl
                p-6
                text-center
                shadow-sm
                border
                border-slate-100
                hover:shadow-lg
                hover:-translate-y-2
                transition-all
                duration-300
              "
            >
              <div
                className={`
                  w-16
                  h-16
                  mx-auto
                  rounded-2xl
                  flex
                  items-center
                  justify-center
                  text-2xl
                  ${stat.color}
                `}
              >
                {stat.icon}
              </div>

              <h2 className="mt-5 text-3xl font-bold text-slate-800">
                {stat.value}
              </h2>

              <p className="mt-2 text-slate-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}