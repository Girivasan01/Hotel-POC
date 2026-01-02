import React, { useState } from "react";

/* ✅ Validation helpers */
const isValidPhone = (phone) => /^[6-9]\d{9}$/.test(phone);
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function CustomerForm({ onSave, onCancel, existing }) {
  const empty = {
    id: null,
    name: "",
    contact: "",
    email: "",
    id_type: "",
    id_number: "",
    id_file: null,
    address: "",
  };

  const [c, setC] = useState(existing || empty);

  const submit = (e) => {
    e.preventDefault();

    if (!c.name.trim()) {
      return alert("Full Name is required");
    }

    if (!c.contact.trim()) {
      return alert("Contact Number is required");
    }

    if (!isValidPhone(c.contact)) {
      return alert("Enter a valid 10-digit mobile number");
    }

    if (!c.email.trim()) {
      return alert("Email is required");
    }

    if (!isValidEmail(c.email)) {
      return alert("Enter a valid email address");
    }

    if (!c.id_type) {
      return alert("Please select ID Proof Type");
    }

    if (!c.id_number.trim()) {
      return alert("ID Number is required");
    }

    onSave({ ...c, id: c.id || Date.now() });
    setC(empty);
  };

  return (
    <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">

      {/* Full Name */}
      <input
        placeholder="Full Name"
        value={c.name}
        onChange={(e) => setC({ ...c, name: e.target.value })}
        className="p-3 rounded-lg border"
      />

      {/* Contact Number */}
      <input
        placeholder="Contact Number"
        value={c.contact}
        maxLength={10}
        onChange={(e) =>
          setC({ ...c, contact: e.target.value.replace(/\D/g, "") })
        }
        className="p-3 rounded-lg border"
      />

      {/* Email */}
      <input
        type="email"
        placeholder="Email"
        value={c.email}
        onChange={(e) => setC({ ...c, email: e.target.value })}
        className="p-3 rounded-lg border"
      />

      {/* Address */}
      <input
        placeholder="Address"
        value={c.address}
        onChange={(e) => setC({ ...c, address: e.target.value })}
        className="p-3 rounded-lg border"
      />

      {/* ID Proof Type */}
      <select
        value={c.id_type}
        onChange={(e) => setC({ ...c, id_type: e.target.value })}
        className="p-3 rounded-lg border"
      >
        <option value="">Select ID Proof Type</option>
        <option value="Aadhar">Aadhar</option>
        <option value="PAN">PAN</option>
        <option value="Passport">Passport</option>
        <option value="Driving License">Driving License</option>
      </select>

      {/* ID Number */}
      <input
        placeholder="ID Number"
        value={c.id_number}
        onChange={(e) => setC({ ...c, id_number: e.target.value })}
        className="p-3 rounded-lg border"
      />

      {/* ID Proof Upload (Normal Width) */}
      <div className="md:col-span-2">
        <label className="text-sm text-gray-600 mb-1 block">
          ID Proof Upload (Image / PDF)
        </label>

        <div className="flex items-center gap-2">
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            onChange={(e) =>
              setC({ ...c, id_file: e.target.files[0] || null })
            }
            className="flex-1 p-2 border rounded-lg"
          />

          {c.id_file && (
            <button
              type="button"
              onClick={() => setC({ ...c, id_file: null })}
              className="px-3 py-2 bg-red-500 text-white rounded-lg text-sm"
            >
              Remove
            </button>
          )}
        </div>

        <p className="text-xs text-gray-500 mt-1">
          Accepted formats: JPG, PNG, PDF (Max 5MB)
        </p>
      </div>

      {/* Actions */}
      <div className="md:col-span-2 flex justify-end gap-3 mt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2 rounded-lg border"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-5 py-2 rounded-lg bg-[#0A1A2F] text-white"
        >
          Save Customer
        </button>
      </div>
    </form>
  );
}
