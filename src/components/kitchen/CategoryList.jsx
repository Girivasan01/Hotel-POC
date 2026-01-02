import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";

export default function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/kitchen/categories`);
      setCategories(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch categories");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const addCategory = async () => {
    if (!newCategory.trim()) return;
    try {
      const res = await axios.post(`${API_BASE_URL}/api/kitchen/categories`, { name: newCategory.trim() });
      setCategories((prev) => [...prev, res.data]);
      setNewCategory("");
    } catch (err) {
      console.error(err);
      alert("Failed to add category");
    }
  };

  const removeCategory = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/kitchen/categories/${id}`);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete category");
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-[#0A1A2F] mb-4">Menu Categories</h2>

      <div className="flex gap-3 mb-4">
        <input
          type="text"
          placeholder="New Category"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="px-3 py-2 border rounded-lg w-full"
        />
        <button
          onClick={addCategory}
          className="px-4 py-2 bg-[#0A1B4D] text-white rounded-lg hover:bg-[#091642]"
        >
          Add
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        {categories.map((c) => (
          <div
            key={c.id}
            className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 shadow-sm flex items-center gap-2"
          >
            {c.name}
            <button onClick={() => removeCategory(c.id)} className="text-red-500 font-bold">×</button>
          </div>
        ))}
      </div>
    </div>
  );
}
