export default function SelectField({
  label,
  name,
  register,
  options = [],
  required = false,
  error,
}) {
  return (
    <div>
      <label className="block mb-2 text-sm font-medium text-slate-700">
        {label}

        {required && (
          <span className="text-red-500 ml-1">*</span>
        )}
      </label>

      <select
        {...register(name)}
        className={`
          w-full
          rounded-xl
          border
          px-4
          py-3
          bg-white
          outline-none
          transition-all
          duration-200
          ${
            error
              ? "border-red-500 focus:ring-red-100"
              : "border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
          }
        `}
      >
        <option value="">Select {label}</option>

        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p className="text-red-500 text-sm mt-2">
          {error}
        </p>
      )}
    </div>
  );
}