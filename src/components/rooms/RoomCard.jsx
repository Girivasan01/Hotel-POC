export default function RoomCard({ room, onEdit, onDelete }) {
  const statusClasses = {
    Available: "bg-green-50 text-green-700 border border-green-200",
    Occupied: "bg-red-50 text-red-700 border border-red-200",
    Cleaning: "bg-yellow-50 text-yellow-700 border border-yellow-200",
    Maintenance: "bg-gray-50 text-gray-600 border border-gray-200",
  };

  const amenitiesList = room.amenities
    ? Object.keys(room.amenities).filter((key) => room.amenities[key])
    : [];

  const addOnsList = room.add_ons
    ? Object.keys(room.add_ons).filter((key) => room.add_ons[key])
    : [];

  return (
    <div className="p-5 bg-white rounded-xl shadow-sm border border-gray-100 
                    hover:shadow-md hover:border-gray-200 transition-all duration-200">

      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-lg font-semibold text-[#0A1A2F]">
            Room {room.room_number}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {room.category}
          </p>
        </div>

        <span
          className={`px-3 py-1 text-xs rounded-full font-medium ${statusClasses[room.status]}`}
        >
          {room.status}
        </span>
      </div>

      {/* Price */}
      <p className="mt-3 text-sm font-medium text-[#0A1A2F]">
        ₹{room.price_per_night}
        <span className="text-gray-500 text-xs font-normal"> / night</span>
      </p>

      <div className="my-4 border-t border-gray-100" />

      {/* Amenities */}
      <div>
        <p className="text-[11px] tracking-wide text-gray-500 font-semibold mb-1">
          AMENITIES
        </p>
        <div className="flex flex-wrap gap-1.5">
          {amenitiesList.length ? (
            amenitiesList.map((a, i) => (
              <span
                key={i}
                className="text-[11px] bg-gray-100 px-2 py-0.5 rounded-md text-gray-700"
              >
                {a}
              </span>
            ))
          ) : (
            <p className="text-[11px] text-gray-400">None</p>
          )}
        </div>
      </div>

      {/* Add-ons */}
      {addOnsList.length > 0 && (
        <div className="mt-4">
          <p className="text-[11px] tracking-wide text-gray-500 font-semibold mb-1">
            ADD-ONS
          </p>
          <div className="flex flex-wrap gap-1.5">
            {addOnsList.map((a, i) => (
              <span
                key={i}
                className="text-[11px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md border border-blue-200"
              >
                {a}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="my-4 border-t border-gray-100" />

      {/* Action buttons */}
      <div className="flex justify-end gap-2">
        <button
          onClick={() => onEdit(room)}
          className="px-4 py-1.5 text-sm rounded-lg bg-[#0A1B4D] 
                     text-white hover:bg-[#091642] transition"
        >
          Edit
        </button>

        <button
          onClick={() => onDelete(room.id)}
          className="px-4 py-1.5 text-sm rounded-lg bg-red-500 
                     text-white hover:bg-red-600 transition"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
