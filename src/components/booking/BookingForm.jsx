import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";

export default function BookingForm({ initialData, onSubmit, onCancel }) {
  const [customers, setCustomers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [availableAddons, setAvailableAddons] = useState([]);

  const isEditing = Boolean(initialData);

  const [form, setForm] = useState(
    initialData || {
      booking_id: "BK-" + Date.now(),
      customer_id: "",
      room_id: "",
      check_in: "",
      check_out: "",
      price: "",
      status: "Confirmed",
      add_ons: {}, // ✅ DYNAMIC ADD-ONS
    }
  );

  /* ===================== FETCH DATA ===================== */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resCustomers, resRooms, resAddons] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/customers`),
          axios.get(`${API_BASE_URL}/api/rooms`),
          axios.get(`${API_BASE_URL}/api/addons`),
        ]);

        setCustomers(resCustomers.data);
        setRooms(resRooms.data);

        // ✅ Initialize add-ons dynamically
        const addonsObj = {};
        resAddons.data.forEach((a) => {
          addonsObj[a.name] = false;
        });

        setAvailableAddons(resAddons.data);

        setForm((prev) => ({
          ...prev,
          add_ons: initialData?.add_ons
            ? resAddons.data.reduce((acc, a) => {
                acc[a.name] = initialData.add_ons.includes(a.name);
                return acc;
              }, {})
            : addonsObj,
        }));
      } catch (error) {
        console.error(error);
        alert("Failed to load required data.");
      }
    };

    fetchData();
  }, [initialData]);

  /* ===================== AUTO PRICE ===================== */
  useEffect(() => {
    if (!form.room_id) return;

    const selectedRoom = rooms.find(
      (r) => r.id === Number(form.room_id)
    );

    if (selectedRoom) {
      setForm((prev) => ({
        ...prev,
        price: selectedRoom.price_per_night,
      }));
    }
  }, [form.room_id, rooms]);

  /* ===================== HANDLERS ===================== */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Toggle dynamic add-on
  const toggleAddon = (addonName) => {
    setForm((prev) => ({
      ...prev,
      add_ons: {
        ...prev.add_ons,
        [addonName]: !prev.add_ons[addonName],
      },
    }));
  };

  const handleSubmit = () => {
    if (!form.customer_id || !form.room_id) {
      alert("Please select a customer and room.");
      return;
    }

    // 🔧 FIX: convert selected add-ons to objects with price
    const selectedAddOns = availableAddons
      .filter((addon) => form.add_ons[addon.name])
      .map((addon) => ({
        description: addon.name,
        amount: addon.price,
      }));


    const payload = {
      ...form,
      add_ons: selectedAddOns,
      check_out: form.check_out || null,
    };

    onSubmit(payload);
  };

  /* ===================== UI ===================== */
  return (
    <div>
      <h2 className="text-2xl font-semibold text-[#0A1B4D] mb-5">
        {isEditing ? "Edit Booking" : "Create Booking"}
      </h2>

      <div className="grid grid-cols-2 gap-4">
        {/* Booking ID */}
        <div>
          <label className="text-sm font-medium">Booking ID</label>
          <input
            disabled
            value={form.booking_id}
            className="w-full px-3 py-2 border rounded-lg bg-gray-100"
          />
        </div>

        {/* Customer */}
        <div>
          <label className="text-sm font-medium">Customer</label>
          <select
            name="customer_id"
            value={form.customer_id}
            onChange={handleChange}
            className="w-full px-3 py-2 border rounded-lg mt-1"
          >
            <option value="">Choose customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.contact}
              </option>
            ))}
          </select>
        </div>

        {/* Room */}
        <div>
          <label className="text-sm font-medium">Room</label>
          <select
            name="room_id"
            value={form.room_id}
            onChange={handleChange}
            className="w-full px-3 py-2 border rounded-lg mt-1"
          >
            <option value="">Choose room</option>
            {rooms
              .filter((r) => {
                if (isEditing && r.id === Number(form.room_id)) return true;
                return r.status === "Available";
              })
              .map((r) => (
                <option key={r.id} value={r.id}>
                  Room {r.room_number} — {r.category} ({r.status})
                </option>
              ))}
          </select>
        </div>

        {/* Price */}
        <div>
          <label className="text-sm font-medium">Room Price</label>
          <input
            readOnly
            value={form.price}
            className="w-full px-3 py-2 border rounded-lg bg-gray-100"
          />
        </div>

        {/* Check-in */}
        <div>
          <label className="text-sm font-medium">Check-in</label>
          <input
            type="datetime-local"
            name="check_in"
            value={form.check_in}
            onChange={handleChange}
            className="w-full px-3 py-2 border rounded-lg mt-1"
          />
        </div>

        {/* Check-out */}
        <div>
          <label className="text-sm font-medium">Check-out</label>
          <input
            type="datetime-local"
            name="check_out"
            value={form.check_out || ""}
            onChange={handleChange}
            className="w-full px-3 py-2 border rounded-lg mt-1"
          />
        </div>

        {/* Status */}
        <div>
          <label className="text-sm font-medium">Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full px-3 py-2 border rounded-lg mt-1"
          >
            <option value="Confirmed">Confirmed</option>
            <option value="Checked-in">Checked-in</option>
            <option value="Checked-out">Checked-out</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* ================= ADD-ONS ================= */}
      <div className="mt-6">
        <p className="text-sm font-medium mb-2">Add-ons</p>
        <div className="flex flex-wrap gap-2">
          {availableAddons.map((addon) => (
            <button
              key={addon.id}
              type="button"
              onClick={() => toggleAddon(addon.name)}
              className={`px-3 py-1 rounded-full text-sm border transition ${
                form.add_ons[addon.name]
                  ? "bg-blue-600 text-white border-blue-700"
                  : "bg-gray-100 border-gray-300 text-gray-700"
              }`}
            >
              {addon.name} (₹{addon.price})
            </button>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-3 mt-8">
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100"
        >
          Cancel
        </button>

        <button
          onClick={handleSubmit}
          className="px-4 py-2 bg-[#0A1B4D] text-white rounded-lg hover:bg-[#091642]"
        >
          Save Booking
        </button>
      </div>
    </div>
  );
}
