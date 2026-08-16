import { FaArrowRight, FaCheckCircle } from "react-icons/fa";
import modulesData from "../../data/modulesData";

export default function OurModules() {
  return (
    <section
      id="services"
      className="scroll-mt-24 pt-15"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto">

          <span className="text-blue-600 font-semibold uppercase tracking-wider">
            Our Modules
          </span>

          <h2 className="mt-4 text-4xl lg:text-5xl font-bold text-slate-900">
            Everything You Need To Manage A Hospital
          </h2>

          <p className="mt-6 text-lg text-slate-600 leading-8">
            MediFlow combines every essential hospital management
            feature into one secure, fast and easy-to-use platform.
          </p>

        </div>

        {/* Cards */}

        <div
          className="
            mt-16
            grid
            grid-cols-1
            md:grid-cols-2
            xl:grid-cols-3
            gap-8
          "
        >

          {modulesData.map((module, index) => {

            const Icon = module.icon;

            return (

              <div
                key={index}
                className="
                  bg-slate-50
                  rounded-3xl
                  border
                  border-slate-200
                  p-8
                  shadow-sm
                  hover:shadow-xl
                  hover:-translate-y-2
                  transition-all
                  duration-300
                  flex
                  flex-col
                "
              >

                {/* Icon */}

                <div
                  className={`
                    w-16
                    h-16
                    rounded-2xl
                    flex
                    items-center
                    justify-center
                    text-3xl
                    ${module.bg}
                    ${module.color}
                  `}
                >
                  <Icon />
                </div>

                {/* Title */}

                <h3 className="mt-6 text-2xl font-bold text-slate-800">
                  {module.title}
                </h3>

                {/* Description */}

                <p className="mt-4 text-slate-600 leading-7 flex-grow">
                  {module.description}
                </p>

                {/* Features */}

                <div className="mt-6 space-y-3">

                  {module.features.map((feature, idx) => (

                    <div
                      key={idx}
                      className="flex items-center gap-3"
                    >

                      <FaCheckCircle
                        className="text-green-500"
                      />

                      <span className="text-slate-700">
                        {feature}
                      </span>

                    </div>

                  ))}

                </div>

                {/* Button */}

                <button
                  className="
                    mt-8
                    flex
                    items-center
                    gap-2
                    font-semibold
                    text-blue-600
                    hover:text-blue-700
                    transition
                  "
                >
                  Learn More

                  <FaArrowRight />
                </button>

              </div>

            );

          })}

        </div>

      </div>
    </section>
  );
}