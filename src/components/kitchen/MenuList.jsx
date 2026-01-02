import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";

export default function MenuList({ onEdit }) {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

const fetchMenu = async () => {
  try {
    const res = await axios.get(`${API_BASE_URL}/api/kitchen/items`); // ✅ correct endpoint
    setMenuItems(res.data);
  } catch (err) {
    console.error(err);
    alert("Failed to fetch menu items");
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchMenu();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this item?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/kitchen/items/${id}`);
      setMenuItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete menu item");
    }
  };

  if (loading) return <p className="text-gray-500">Loading menu items...</p>;
  if (!menuItems.length) return <p className="text-gray-500">No menu items added yet</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {menuItems.map((item) => (
        <div
          key={item.id}
          className="p-5 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition"
        >
          <h2 className="text-lg font-semibold text-[#0A1A2F]">{item.name}</h2>
          <p className="text-sm text-gray-500">{item.category}</p>
          <p className="mt-2 text-[#0A1A2F] font-medium">₹{item.price}</p>
          <p
            className={`mt-1 text-sm font-medium ${
              item.stock > 0 ? "text-green-600" : "text-red-500"
            }`}
          >
            Stock: {item.stock}
          </p>
          <p
            className={`mt-1 text-sm font-medium ${
              item.status === "Available" ? "text-green-600" : "text-red-500"
            }`}
          >
            Status: {item.status}
          </p>
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => onEdit(item)}
              className="px-4 py-1.5 bg-[#0A1B4D] text-white rounded-lg hover:bg-[#091642] transition"
            >
              Edit
            </button>
            <button
              onClick={() => handleDelete(item.id)}
              className="px-4 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
