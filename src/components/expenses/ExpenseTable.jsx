const ExpenseTable = ({ expenses, loading, onDelete }) => {
  if (loading) {
    return (
      <div className="py-10 text-center text-gray-400 text-sm">
        Loading expenses...
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="py-10 text-center text-gray-400 text-sm">
        No expenses found
      </div>
    );
  }

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      onDelete(id);
    }
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm border-collapse">
        {/* TABLE HEADER */}
        <thead className="sticky top-0 bg-gray-50 z-10">
          <tr className="text-gray-600 border-b">
            <th className="px-5 py-3 text-left font-semibold">Title</th>
            <th className="px-5 py-3 text-left font-semibold">Category</th>
            <th className="px-5 py-3 text-left font-semibold">Date</th>
            <th className="px-5 py-3 text-right font-semibold">
              Amount (₹)
            </th>
            <th className="px-5 py-3 text-center font-semibold">
              Action
            </th>
          </tr>
        </thead>

        {/* TABLE BODY */}
        <tbody>
          {expenses.map((e, index) => (
            <tr
              key={e.id}
              className={`border-b transition
                ${index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                hover:bg-gray-100`}
            >
              {/* TITLE */}
              <td className="px-5 py-4 text-gray-800 font-medium">
                {e.title}
              </td>

              {/* CATEGORY */}
              <td className="px-5 py-4">
                {e.category ? (
                  <span className="inline-block px-2 py-1 rounded-md text-xs
                                   bg-blue-100 text-blue-700 font-medium">
                    {e.category}
                  </span>
                ) : (
                  <span className="text-gray-400">—</span>
                )}
              </td>

              {/* DATE */}
              <td className="px-5 py-4 text-gray-600">
                {e.expense_date}
              </td>

              {/* AMOUNT */}
              <td className="px-5 py-4 text-right font-semibold text-gray-900">
                ₹{e.amount}
              </td>

              {/* ACTION */}
              <td className="px-5 py-4 text-center">
                <button
                  onClick={() => handleDelete(e.id)}
                  className="text-red-500 hover:text-red-700
                             font-medium text-sm transition"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ExpenseTable;
