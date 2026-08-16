import { Link } from "react-router-dom";
import { FaArrowRight, FaHospital } from "react-icons/fa";

export default function CTASection() {
  return (
    <section
      id="contact"
      className="
        relative
        overflow-hidden
        bg-blue-600
        py-20
        lg:py-24
      "
    >
      {/* Decorative Background */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-cyan-300/10 blur-3xl" />

      {/* Content */}
      <div
        className="
          relative
          max-w-5xl
          mx-auto
          px-6
          lg:px-8
          text-center
        "
      >
        {/* Icon */}
        <div
          className="
            w-16
            h-16
            mx-auto
            mb-6
            rounded-2xl
            bg-white/15
            flex
            items-center
            justify-center
            text-white
            text-2xl
          "
        >
          <FaHospital />
        </div>

        {/* Heading */}
        <h2
          className="
            text-4xl
            sm:text-5xl
            lg:text-6xl
            font-black
            text-white
            leading-tight
          "
        >
          Ready to Transform
          <br className="hidden sm:block" />
          Your Hospital?
        </h2>

        {/* Description */}
        <p
          className="
            mt-6
            max-w-2xl
            mx-auto
            text-lg
            lg:text-xl
            text-blue-100
            leading-8
          "
        >
          Manage patients, appointments, medical records and billing
          from one secure and modern healthcare platform.
        </p>

        {/* Buttons */}
        <div
          className="
            mt-10
            flex
            flex-col
            sm:flex-row
            justify-center
            gap-4
          "
        >
          <Link
            to="/patient/login"
            className="
              inline-flex
              items-center
              justify-center
              gap-3
              bg-white
              text-blue-600
              px-7
              py-4
              rounded-2xl
              font-semibold
              shadow-lg
              hover:bg-blue-50
              hover:-translate-y-1
              transition-all
              duration-300
            "
          >
            Patient Portal
            <FaArrowRight />
          </Link>

          <Link
            to="/login"
            className="
              inline-flex
              items-center
              justify-center
              gap-3
              border-2
              border-white
              text-white
              px-7
              py-4
              rounded-2xl
              font-semibold
              hover:bg-white/10
              hover:-translate-y-1
              transition-all
              duration-300
            "
          >
            Management Portal
          </Link>
        </div>

        {/* Small Trust Text */}
        <p className="mt-8 text-sm text-blue-100">
          Secure • Modern • Built for Healthcare
        </p>
      </div>
    </section>
  );
}