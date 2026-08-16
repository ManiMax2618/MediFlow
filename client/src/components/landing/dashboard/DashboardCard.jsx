export default function DashboardCard({
  title,
  value,
  icon,
  color,
}) {
  return (
    <div
      className="
        bg-white
        rounded-2xl
        p-4
        shadow-sm
        border
        border-slate-100
        hover:shadow-md
        transition-all
        duration-300
      "
    >
      <div className="flex items-center justify-between">

        <div>

          <p className="text-sm text-slate-500">
            {title}
          </p>

          <h3 className="text-2xl font-bold text-slate-800 mt-2">
            {value}
          </h3>

        </div>

        <div
          className={`
            w-12
            h-12
            rounded-xl
            flex
            items-center
            justify-center
            text-white
            ${color}
          `}
        >
          {icon}
        </div>

      </div>
    </div>
  );
}