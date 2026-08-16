import { FaStar } from "react-icons/fa";
import { testimonials } from "../../data/testimonialsData";

export default function Testimonials() {
  return (
    <section
      className="
        py-24
        bg-slate-50
      "
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        {/* Heading */}

        <div className="text-center max-w-3xl mx-auto">

          <p className="text-blue-600 font-semibold uppercase tracking-wider">
            Testimonials
          </p>

          <h2
            className="
              mt-3
              text-4xl
              lg:text-5xl
              font-black
              text-slate-900
            "
          >
            Trusted By Healthcare Professionals
          </h2>

          <p
            className="
              mt-6
              text-lg
              text-slate-600
              leading-8
            "
          >
            Hospitals and clinics trust MediFlow to simplify patient
            management, appointments and hospital operations.
          </p>

        </div>

        {/* Cards */}

        <div
          className="
            mt-16
            grid
            md:grid-cols-2
            lg:grid-cols-3
            gap-8
          "
        >
          {testimonials.map((item) => (

            <div
              key={item.id}
              className="
                bg-white
                rounded-3xl
                p-8
                shadow-sm
                border
                border-slate-100
                hover:shadow-xl
                hover:-translate-y-2
                transition-all
                duration-300
              "
            >

              {/* Rating */}

              <div className="flex gap-1 text-yellow-400">

                {[...Array(item.rating)].map((_, index) => (
                  <FaStar key={index} />
                ))}

              </div>

              {/* Review */}

              <p
                className="
                  mt-6
                  text-slate-600
                  leading-8
                "
              >
                "{item.review}"
              </p>

              {/* Doctor */}

              <div className="flex items-center gap-4 mt-8">

                <img
                  src={item.avatar}
                  alt={item.name}
                  className="
                    w-14
                    h-14
                    rounded-full
                    object-cover
                  "
                />

                <div>

                  <h3
                    className="
                      font-bold
                      text-lg
                      text-slate-900
                    "
                  >
                    {item.name}
                  </h3>

                  <p className="text-slate-500 text-sm">
                    {item.role}
                  </p>

                  <p className="text-blue-600 text-sm font-medium">
                    {item.hospital}
                  </p>

                </div>

              </div>

            </div>

          ))}
        </div>

      </div>
    </section>
  );
}