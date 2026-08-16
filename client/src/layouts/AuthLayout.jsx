import Logo from "../components/common/Logo";

export default function AuthLayout({
  title,
  subtitle,
  children,
}) {
  return (
    <div
      className="
        min-h-screen
        lg:h-screen
        bg-slate-100
        flex
        flex-col
        lg:flex-row
        lg:overflow-hidden
      "
    >
      {/* =====================================================
          Left Side
      ===================================================== */}

      <div
        className="
          hidden
          lg:flex
          lg:w-1/2
          bg-blue-600
          text-white
          items-center
          justify-center
          px-16
        "
      >
        <div className="max-w-md">
          <h1 className="text-6xl font-bold leading-tight">
            Welcome to MediFlow
          </h1>

          <p className="mt-8 text-xl leading-9 opacity-90">
            Smart hospital management made simple.
            Manage patients, appointments, doctors,
            billing and medical records from one place.
          </p>
        </div>
      </div>

      {/* =====================================================
          Right Side
      ===================================================== */}

      <div
        className="
          w-full
          lg:w-1/2
          min-h-screen
          bg-slate-100
          flex
          items-center
          justify-center
          px-4
          sm:px-6
          py-6
          lg:p-8
        "
      >
        <div
          className="
            w-full
            max-w-md
            bg-white
            rounded-3xl
            shadow-2xl
            p-6
            sm:p-8
          "
        >

          {/* =================================================
              MediFlow Logo
              LEFT ALIGNED ON ALL SCREEN SIZES
          ================================================= */}

          <div
            className="
              w-full
              flex
              justify-start
              text-left
              mb-6
            "
          >
            <Logo />
          </div>

          {/* =================================================
              Portal Title
          ================================================= */}

          <div className="text-center">
            <h2
              className="
                text-2xl
                sm:text-3xl
                font-bold
                text-slate-800
              "
            >
              {title}
            </h2>

            <p
              className="
                text-sm
                sm:text-base
                text-gray-500
                mt-1
                mb-5
              "
            >
              {subtitle}
            </p>
          </div>

          {/* =================================================
              Page Content
          ================================================= */}

          {children}

        </div>
      </div>
    </div>
  );
}