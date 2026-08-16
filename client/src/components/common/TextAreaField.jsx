export default function TextAreaField({
  label,
  name,
  register,
  placeholder,
  rows = 4,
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

      <textarea
        rows={rows}
        placeholder={placeholder}
        {...register(name)}
        className={`
          w-full
          rounded-xl
          border
          px-4
          py-3
          resize-none
          outline-none
          transition-all
          duration-200
          ${
            error
              ? "border-red-500 focus:ring-red-100"
              : "border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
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