import { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";

const categories = ["Breakfast", "Lunch", "Dinner", "Snacks / Beverages"];
const statuses = ["Available", "Out of Stock"];

export default function MenuForm({ initialData, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: "",
    category: "Breakfast",
    price: "",
    stock: "",
    status: "Available",
  });

  useEffect(() => {
    if (initialData) setForm(initialData);
  }, [initialData]);

  const handleSubmit = async () => {
    if (!form.name || !form.price || form.stock === "") {
      return alert("Please fill all fields");
    }

    try {
      if (initialData) {
        // ✅ Update existing item
        await axios.put(`${API_BASE_URL}/api/kitchen/items/${initialData.id}`, form);
        alert("Menu item updated");
      } else {
        // ✅ Create new item
        await axios.post(`${API_BASE_URL}/api/kitchen/items`, form);
        alert("Menu item added");
      }
      onSubmit(); // close modal & refresh list
    } catch (err) {
      console.error(err);
      alert("Failed to save menu item");
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-[#0A1A2F] mb-5">
        {initialData ? "Edit Menu Item" : "Add Menu Item"}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-gray-600">Item Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg mt-1"
          />
        </div>

        <div>
          <label className="text-sm text-gray-600">Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg mt-1"
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm text-gray-600">Price</label>
          <input
            type="number"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg mt-1"
          />
        </div>

        <div>
          <label className="text-sm text-gray-600">Stock</label>
          <input
            type="number"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg mt-1"
          />
        </div>

        <div>
          <label className="text-sm text-gray-600">Status</label>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg mt-1"
          >
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-6">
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
          Save Item
        </button>
      </div>
    </div>
  );
}
