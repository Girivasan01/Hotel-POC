// components/customers/CustomerList.jsx
import React, { useEffect, useState } from "react";
import CustomerForm from "./CustomerForm";
import CustomerDetails from "./CustomerDetails";
import axios from "axios";
import { API_BASE_URL } from "../../config";

export default function CustomerList() {
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [active, setActive] = useState(null);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/customers`);
      setCustomers(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const saveCustomer = async (c) => {
    try {
      if (editing) {
        await axios.put(`${API_BASE_URL}/api/customers/${c.id}`, c);
      } else {
        await axios.post(`${API_BASE_URL}/api/customers`, c);
      }
      setShowForm(false);
      setEditing(null);
      fetchCustomers();
    } catch (err) {
      console.error(err);
      alert("Failed to save customer");
    }
  };

  const deleteCustomer = async (id) => {
    if (!window.confirm("Delete this customer?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/customers/${id}`);
      setCustomers(customers.filter(c => c.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete customer");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Customers</h3>
        <button
          onClick={() => { setShowForm(s => !s); setEditing(null); }}
          className="px-4 py-2 rounded-lg bg-[#0A1B4D] text-white"
        >
          Add Customer
        </button>
      </div>

      {/* Customer Form */}
      {showForm && (
        <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition">
          <CustomerForm
            onSave={saveCustomer}
            onCancel={() => { setShowForm(false); setEditing(null); }}
            existing={editing}
          />
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <p className="text-gray-500">Loading customers...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-2xl shadow-sm border border-gray-200 divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Name</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Contact</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Email</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">ID Proof</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">ID Number</th>
                <th className="px-6 py-3 text-center text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {customers.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-gray-500">
                    No customers found
                  </td>
                </tr>
              )}
              {customers.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 text-sm text-gray-900">{c.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{c.contact}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{c.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{c.id_type}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{c.id_number || "-"}</td>
                  <td className="px-6 py-4 text-center flex justify-center gap-2">
                    <button
                      onClick={() => setActive(c)}
                      className="px-3 py-1 text-sm rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition"
                    >
                      View
                    </button>
                    <button
                      onClick={() => { setEditing(c); setShowForm(true); }}
                      className="px-3 py-1 text-sm rounded-lg bg-[#0A1B4D] text-white"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteCustomer(c.id)}
                      className="px-3 py-1 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600 transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Customer Details Modal */}
      {active && <CustomerDetails customer={active} onClose={() => setActive(null)} />}
    </div>
  );
}
