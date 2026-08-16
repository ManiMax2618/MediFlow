const activities = [
  "Patient John booked an appointment",
  "Dr. Sarah completed consultation",
  "Invoice #1256 generated",
];

export default function ActivityList() {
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
      <h3 className="font-semibold text-slate-700 mb-4">
        Recent Activity
      </h3>

      <div className="space-y-4">

        {activities.map((item, index) => (

          <div
            key={index}
            className="flex items-start gap-3"
          >

            <div className="w-3 h-3 rounded-full bg-green-500 mt-2"></div>

            <p className="text-sm text-slate-600">
              {item}
            </p>

          </div>

        ))}

      </div>
    </div>
  );
}