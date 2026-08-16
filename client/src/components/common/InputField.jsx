export default function InputField({
  label,
  type = "text",
  placeholder,
  register,
  name,
  required = false,
  error,
  disabled = false,
}) {
  return (
    <div>
      <label className="block mb-2 text-sm font-medium text-slate-700">
        {label}

        {required && (
          <span className="text-red-500 ml-1">*</span>
        )}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        {...register(name)}
        className={`
          w-full
          rounded-xl
          border
          px-4
          py-3
          outline-none
          transition-all
          duration-200
          ${
            error
              ? "border-red-500 focus:ring-red-100 focus:border-red-500"
              : "border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
          }
          ${
            disabled
              ? "bg-slate-100 cursor-not-allowed"
              : "bg-white"
          }
        `}
      />

      {error && (
        <p className="text-red-500 text-sm mt-2">
          {error}
        </p>
      )}
    </div>
  );
}