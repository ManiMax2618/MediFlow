export default function RevenueChart() {
  const bars = [45, 70, 55, 90, 65, 80, 100];

  return (
    <div
      className="
        bg-white
        rounded-2xl
        p-5
        shadow-sm
        border
        border-slate-100
      "
    >
      <h3 className="font-semibold text-slate-700 mb-5">
        Weekly Revenue
      </h3>

      <div className="flex items-end justify-between h-40">

        {bars.map((height, index) => (
          <div
            key={index}
            style={{ height: `${height}%` }}
            className="
              w-8
              rounded-t-xl
              bg-blue-500
              hover:bg-blue-600
              transition
            "
          />
        ))}

      </div>
    </div>
  );
}