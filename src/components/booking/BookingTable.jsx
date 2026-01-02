export default function BookingTable({
  bookings,
  parseAddOns,
  formatDate,
  onDelete,
  onCheckout,
  onStatusChange,
}) {
  return (
    <div className="space-y-4">
      {bookings.map((b) => {
        const addons = parseAddOns(b.add_ons);
        const isCheckedIn = b.status?.toLowerCase() === "checked-in";

        return (
          <div
            key={b.id}
            className="bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition"
          >
            {/* TOP ROW */}
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500">Booking ID</p>
                <p className="font-semibold">{b.booking_id}</p>
              </div>

              <div className="flex gap-2">
                {isCheckedIn && (
                  <button
                    onClick={() => onCheckout(b)}
                    className="px-3 py-1.5 rounded-lg bg-[#0A1B4D]  text-white text-sm"
                  >
                    Check Out
                  </button>
                )}
                <button
                  onClick={() => onDelete(b.id)}
                  className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-sm"
                >
                  Delete
                </button>
              </div>
            </div>

            {/* MIDDLE INFO */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <Info label="Guest" value={b.customer_name} />

              <Info
                label="Room"
                value={`${b.room_number} — ${b.room_category}`}
              />

              <Info
                label="Confirmed"
                value={formatDate(b.check_in)}
              />

              <Info
                label="Check-out"
                value={b.check_out ? formatDate(b.check_out) : "—"}
              />
            </div>

            {/* BOTTOM ROW */}
            <div className="flex justify-between items-center mt-4 pt-4 border-t">
              <div className="flex gap-6">
                <Info
                  label="Price"
                  value={`₹${b.price}`}
                  bold
                />

                <div>
                  <p className="text-sm text-gray-500">Add-ons</p>
                  {addons.length ? (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {addons.map((a, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700"
                        >
                          {typeof a === "string"
                            ? a.replace("_", " ")
                            : a.description || a.label}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 mt-1">None</p>
                  )}
                </div>
              </div>

              <select
                value={b.status}
                onChange={(e) =>
                  onStatusChange(b.id, e.target.value)
                }
                className="border rounded-lg px-3 py-1.5 text-sm"
              >
                <option>Confirmed</option>
                <option>Checked-in</option>
                <option>Checked-out</option>
                <option>Cancelled</option>
              </select>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* SMALL HELPER */
const Info = ({ label, value, bold }) => (
  <div>
    <p className="text-sm text-gray-500">{label}</p>
    <p className={bold ? "font-semibold" : ""}>{value}</p>
  </div>
);
