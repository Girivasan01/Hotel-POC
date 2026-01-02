import { useEffect, useState } from "react";

const AddExpenseModal = ({ open, onClose, onAdd, loading, error }) => {
  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "",
    expense_date: "",
  });

  // Close modal on ESC key
  useEffect(() => {
    if (!open) return;

    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open, onClose]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (loading) return;

    if (!form.title || !form.amount || !form.expense_date) {
      alert("Title, Amount & Date are required");
      return;
    }

    try {
      await onAdd({
        ...form,
        amount: Number(form.amount),
      });

      // Reset form only on success
      setForm({
        title: "",
        amount: "",
        category: "",
        expense_date: "",
      });

      onClose();
    } catch {
      // error handled in hook
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      {/* MODAL CARD */}
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">
            Add Expense
          </h2>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 text-xl"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        {/* ERROR */}
        {error && (
          <p className="text-red-600 mb-3 text-sm">{error}</p>
        )}

        {/* FORM */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            name="title"
            placeholder="Expense Title"
            value={form.title}
            onChange={handleChange}
            className="input"
            autoFocus
          />

          <input
            type="number"
            name="amount"
            placeholder="Amount"
            value={form.amount}
            onChange={handleChange}
            className="input"
          />

          <input
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={handleChange}
            className="input"
          />

          <input
            type="date"
            name="expense_date"
            value={form.expense_date}
            onChange={handleChange}
            className="input"
          />
        </div>

        {/* ACTIONS */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2 rounded-lg bg-[#09172A] text-white font-medium
                       hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Add Expense"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddExpenseModal;
