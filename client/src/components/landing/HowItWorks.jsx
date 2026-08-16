import workflowData from "../../data/workflowData";

export default function HowItWorks() {
  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto">

          <span className="text-blue-600 font-semibold uppercase tracking-wider">
            Workflow
          </span>

          <h2 className="mt-4 text-4xl lg:text-5xl font-bold text-slate-900">
            How MediFlow Works
          </h2>

          <p className="mt-6 text-lg text-slate-600 leading-8">
            A simple workflow that helps hospitals manage patients
            efficiently from registration to reporting.
          </p>

        </div>

        {/* Timeline */}
        <div className="mt-20 relative">

          {/* Desktop Connector */}
          <div className="hidden lg:block absolute top-14 left-0 right-0 h-1 bg-slate-200"></div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 relative">

            {workflowData.map((item) => {

              const Icon = item.icon;

              return (
                <div
                  key={item.step}
                  className="relative text-center"
                >

                  {/* Step Circle */}
                  <div
                    className={`
                      mx-auto
                      w-20
                      h-20
                      rounded-full
                      flex
                      items-center
                      justify-center
                      text-3xl
                      shadow-lg
                      relative
                      z-10
                      ${item.color}
                    `}
                  >
                    <Icon />
                  </div>

                  {/* Step Number */}
                  <span className="block mt-4 text-blue-600 font-bold">
                    Step {item.step}
                  </span>

                  {/* Title */}
                  <h3 className="mt-2 text-xl font-bold text-slate-800">
                    {item.title}
                  </h3>

                  {/* Description */}
                  <p className="mt-3 text-slate-600 text-sm leading-6">
                    {item.description}
                  </p>

                </div>
              );

            })}

          </div>

        </div>

      </div>
    </section>
  );
}