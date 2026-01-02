const StatCard = ({ label, value, color, icon }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between">
        {/* LEFT */}
        <div>
          <p className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
            {label}
          </p>

          <p className={`mt-2 text-3xl font-bold ${color}`}>
            {value}
          </p>
        </div>

        {/* RIGHT ICON */}
        {icon && (
          <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-white shadow-sm">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
