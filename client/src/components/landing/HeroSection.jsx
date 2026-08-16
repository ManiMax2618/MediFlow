import { Link } from "react-router-dom";
import { FaArrowRight, FaHospital } from "react-icons/fa";
import HeroDashboard from "./dashboard/HeroDashboard";

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-slate-50 scroll-mt-24"
    >
      {/* Decorative Background */}
      <div className="absolute top-20 -left-24 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl"></div>

      <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-100/40 rounded-full blur-3xl"></div>

      {/* Container */}
      <div
        className="
          max-w-7xl
          mx-auto
          px-6
          lg:px-8
          pt-6
          lg:pt-8
          pb-16
          lg:pb-20
        "
      >
        <div
          className="
            grid
            lg:grid-cols-2
            gap-10
            lg:gap-16
            items-center
            lg:min-h-[760px]
          "
        >
          {/* LEFT SIDE */}
          <div>
            {/* Badge */}
            <div
              className="
                inline-flex
                items-center
                gap-2
                bg-blue-100
                text-blue-700
                px-4
                py-2
                rounded-full
                font-medium
                mb-5
              "
            >
              <FaHospital />
              Hospital Management Software
            </div>

            {/* Heading */}
            <h1
              className="
                text-4xl
                sm:text-5xl
                lg:text-7xl
                font-black
                text-slate-900
                leading-tight
              "
            >
              Smart
              <span className="text-blue-600"> Healthcare</span>

              <br />

              Management

              <br />

              System
            </h1>

            {/* Description */}
            <p
              className="
                mt-7
                text-lg
                lg:text-xl
                text-slate-600
                leading-8
                max-w-lg
              "
            >
              Manage patients, doctors, appointments, medical records and
              billing from one secure, modern platform designed for hospitals
              and clinics.
            </p>

            {/* Buttons */}
            <div
              className="
                mt-8
                flex
                flex-col
                sm:flex-row
                gap-4
              "
            >
              <Link
                to="/patient/login"
                className="
                  flex
                  items-center
                  justify-center
                  gap-3
                  bg-blue-600
                  hover:bg-blue-700
                  text-white
                  px-7
                  py-4
                  rounded-2xl
                  font-semibold
                  transition-all
                  duration-300
                  hover:-translate-y-1
                "
              >
                Patient Portal

                <FaArrowRight />
              </Link>

              <Link
                to="/login"
                className="
                  flex
                  items-center
                  justify-center
                  gap-3
                  border-2
                  border-blue-600
                  text-blue-600
                  hover:bg-blue-50
                  px-7
                  py-4
                  rounded-2xl
                  font-semibold
                  transition-all
                  duration-300
                  hover:-translate-y-1
                "
              >
                Management Portal
              </Link>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div
            className="
              flex
              justify-center
              lg:justify-end
              lg:items-start
            "
          >
            <HeroDashboard />
          </div>
        </div>
      </div>
    </section>
  );
}