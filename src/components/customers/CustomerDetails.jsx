// components/customers/CustomerDetails.jsx
import React from "react";

export default function CustomerDetails({ customer, onClose }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm z-50">
      <div className="w-full max-w-2xl card rounded-2xl p-6 shadow-soft border border-white/6 bg-white">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-2xl font-semibold text-royal-900">{customer.name}</h3>
            <div className="text-sm text-gray-600 mt-1">{customer.contact} • {customer.email}</div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 font-bold">✕</button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 text-gray-700">
          <div>
            <div className="text-sm text-gray-500">ID Proof Type</div>
            <div className="font-medium">{customer.id_type}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">ID Number</div>
            <div className="font-medium">{customer.id_number}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Address</div>
            <div className="font-medium">{customer.address}</div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-md bg-white/5">Close</button>
        </div>
      </div>
    </div>
  );
}
