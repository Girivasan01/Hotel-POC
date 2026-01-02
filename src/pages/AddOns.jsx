import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import Container from "../components/layout/Container";

export default function AddOns() {
  const [addons, setAddOns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // Fetch all add-ons
  const fetchAddOns = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/addons`);
      setAddOns(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch add-ons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddOns();
  }, []);

  // Create add-on
  const createAddOn = async () => {
    if (!newName.trim() || newPrice === "") return alert("Enter name and price");
    try {
      await axios.post(`${API_BASE_URL}/api/addons`, {
        name: newName.trim(),
        price: Number(newPrice),
      });
      setNewName("");
      setNewPrice("");
      fetchAddOns();
    } catch (err) {
      console.error(err);
      alert("Failed to create add-on");
    }
  };

  // Delete add-on
  const deleteAddOn = async (id) => {
    if (!window.confirm("Delete this add-on?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/addons/${id}`);
      fetchAddOns();
    } catch (err) {
      console.error(err);
      alert("Failed to delete add-on");
    }
  };

  // Pagination logic
  const indexOfLast = currentPage * rowsPerPage;
  const indexOfFirst = indexOfLast - rowsPerPage;
  const currentRows = addons.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(addons.length / rowsPerPage);

  return (
    <Container>
      <div className="space-y-6">
        {/* ===== Add Add-On ===== */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
          <h2 className="text-2xl font-semibold text-[#0A1A2F] mb-6">
            Manage Add-Ons
          </h2>

          {/* Form */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <input
              type="text"
              placeholder="Add-On Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="px-4 py-2 border rounded-lg w-full"
            />
            <input
              type="number"
              placeholder="Price"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="px-4 py-2 border rounded-lg w-full"
            />
            <button
              onClick={createAddOn}
              className="px-6 py-2 bg-[#0A1B4D] text-white rounded-lg hover:bg-[#091642] transition"
            >
              Add
            </button>
          </div>

          {/* Table */}
          {loading ? (
            <p className="text-gray-500">Loading add-ons...</p>
          ) : currentRows.length === 0 ? (
            <p className="text-gray-500">No add-ons found</p>
          ) : (
            <>
              <table className="w-full text-sm border-collapse">
                <thead className="bg-gray-50 text-gray-700">
                  <tr>
                    <th className="p-4 text-left border-b">Name</th>
                    <th className="p-4 text-left border-b">Price</th>
                    <th className="p-4 text-left border-b">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRows.map((a) => (
                    <tr key={a.id} className="hover:bg-gray-50">
                      <td className="p-4 border-b">{a.name}</td>
                      <td className="p-4 border-b">₹{a.price}</td>
                      <td className="p-4 border-b">
                        <button
                          onClick={() => deleteAddOn(a.id)}
                          className="text-red-500 font-semibold hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              <div className="mt-4 flex justify-end items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  Prev
                </button>
                <span className="px-2 py-1">
                  {currentPage} / {totalPages}
                </span>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </Container>
  );
}
