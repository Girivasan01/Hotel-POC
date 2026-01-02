// components/rooms/RoomForm.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";


const categories = ["Single", "Double", "Deluxe", "Suite", "Family"];
const statuses = ["Available", "Occupied", "Cleaning", "Maintenance"];
const amenitiesList = ["AC", "TV", "WiFi", "Attached Bathroom"];
const addonsList = [];

export default function RoomForm({ initialData, onSubmit, onCancel }) {
  const [dynamicAddons, setDynamicAddons] = useState([]);
  const [form, setForm] = useState({
    room_number: "",
    category: "Single",
    status: "Available",
    price_per_night: "",
    amenities: [],
    add_ons: []
  });

  useEffect(() => {
    if (initialData) {
      const amenitiesArr = initialData.amenities
        ? Object.keys(initialData.amenities).filter(k => initialData.amenities[k])
        : [];

      const addOnsArr = initialData.add_ons
        ? Object.keys(initialData.add_ons).filter(k => initialData.add_ons[k])
        : [];

      setForm({
        room_number: initialData.room_number || "",
        category: initialData.category || "Single",
        status: initialData.status || "Available",
        price_per_night: initialData.price_per_night || "",
        amenities: amenitiesArr,
        add_ons: addOnsArr
      });
    }
  }, [initialData]);

  useEffect(() => {
    const fetchAddons = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/addons`);
        setDynamicAddons(res.data || []);
      } catch (err) {
        console.error("Failed to fetch add-ons", err);
      }
    };

    fetchAddons();
  }, []);


  const toggleArrayValue = (field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(v => v !== value)
        : [...prev[field], value]
    }));
  };

  const handleSubmit = () => {
    if (!form.room_number.trim()) return alert("Room number is required");
    if (!form.price_per_night || form.price_per_night < 0) return alert("Price must be valid");

    const amenitiesObj = Object.fromEntries(amenitiesList.map(a => [a, form.amenities.includes(a) ? 1 : 0]));
    const addOnsObj = Object.fromEntries(
      (dynamicAddons.length ? dynamicAddons.map(a => a.name) : addonsList)
        .map(a => [a, form.add_ons.includes(a) ? 1 : 0])
    );


    onSubmit({
      ...form,
      amenities: amenitiesObj,
      add_ons: addOnsObj,
      price_per_night: Number(form.price_per_night)
    });
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-royal-900 mb-5">
        {initialData ? "Edit Room" : "Add New Room"}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Room Number */}
        <div>
          <label className="text-sm text-gray-600">Room Number</label>
          <input
            className="w-full mt-1 p-2 rounded-lg border border-gray-300 focus:border-royal-900 outline-none"
            value={form.room_number}
            onChange={(e) => setForm({ ...form, room_number: e.target.value })}
          />
        </div>

        {/* Category */}
        <div>
          <label className="text-sm text-gray-600">Category</label>
          <select
            className="w-full mt-1 p-2 rounded-lg border border-gray-300"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="text-sm text-gray-600">Status</label>
          <select
            className="w-full mt-1 p-2 rounded-lg border border-gray-300"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        {/* Price */}
        <div>
          <label className="text-sm text-gray-600">Price per Night (₹)</label>
          <input
            type="number"
            className="w-full mt-1 p-2 rounded-lg border border-gray-300"
            value={form.price_per_night}
            onChange={(e) => setForm({ ...form, price_per_night: e.target.value })}
          />
        </div>
      </div>

      {/* Amenities */}
      <div className="mt-5">
        <label className="text-sm text-gray-600">Amenities</label>
        <div className="flex flex-wrap gap-3 mt-2">
          {amenitiesList.map(a => (
            <label key={a} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.amenities.includes(a)}
                onChange={() => toggleArrayValue("amenities", a)}
              />
              {a}
            </label>
          ))}
        </div>
      </div>

      {/* Add-ons */}
      <div className="mt-5">
        <label className="text-sm text-gray-600">Add-ons</label>
        <div className="flex flex-wrap gap-3 mt-2">
          {(dynamicAddons.length
            ? dynamicAddons.map(a => a.name)
            : addonsList
          ).map(a => (
            <label key={a} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.add_ons.includes(a)}
                onChange={() => toggleArrayValue("add_ons", a)}
              />
              {a}
            </label>
          ))}
        </div>
      </div>

   <div className="flex justify-end gap-4 mt-8">
  <button
    type="button"
    className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg ml-3 hover:bg-gray-400"
    onClick={onCancel}
  >
    Cancel
  </button>

  <button
    type="button"
    className="px-4 py-2 bg-[#0A1B4D] text-white rounded-lg shadow-md 
               hover:bg-[#091642] transition-all duration-200"
    onClick={handleSubmit} // ✅ Call the submit function
  >
    Save
  </button>
</div>

    </div>
  );
}