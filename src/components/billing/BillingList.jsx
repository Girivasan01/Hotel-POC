import { useEffect,useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";

const GST_RATE = 0.18;

export default function BillingList() {
  const [billings, setBillings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [gstIncluded, setGstIncluded] = useState(true);
  const [menuItems, setMenuItems] = useState([]);
  const [availableAddOns, setAvailableAddOns] = useState([]);


  const parseBillAddOns = (addOns) => {
  if (!addOns) return [];

  // backend already sends array
  if (Array.isArray(addOns)) {
    return addOns.map(a => ({
      name: a.name,
      qty: Number(a.qty) || 1,
      price: Number(a.price) || 0,
    }));
  }

  // fallback if string
  try {
    const parsed = JSON.parse(addOns);
    return Array.isArray(parsed)
      ? parsed.map(a => ({
          name: a.name || a.description,
          qty: Number(a.qty) || 1,
          price: Number(a.price || a.amount) || 0,
        }))
      : [];
  } catch {
    return [];
  }
};



  // Editable form
  const [form, setForm] = useState({
    room_price: 0,
    add_ons: [],
    kitchen_orders: [],
    discount: 0,
  });

  useEffect(() => {
    fetchBills();
  }, []);

  

  const fetchBills = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/billings`);
      setBillings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch billings");
    } finally {
      setLoading(false);
    }
  };

  const parseJSON = (str) => {
    try {
      const parsed = JSON.parse(str);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  // ================= ADD FIX: rehydrate add-ons after modal opens =================
  useEffect(() => {
    if (!modalOpen) return;
    if (!availableAddOns.length) return;
    if (!form.add_ons.length) return;

    const hydratedAddOns = form.add_ons.map(a => {
      const match = availableAddOns.find(x => x.name === a.name);
      return match
        ? { ...a, price: match.price }
        : a;
    });

    setForm(prev => ({
      ...prev,
      add_ons: hydratedAddOns
    }));
  }, [availableAddOns, modalOpen]);
  // ================= END FIX =================


  const openModal = async (bill) => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/api/billings/${bill.bill_id}`
    );

    setSelectedBill(res.data);

    setForm({
      room_price: res.data.room_price || res.data.total_amount || 0,
      add_ons: parseBillAddOns(res.data.add_ons), // ✅ FIXED
      kitchen_orders: res.data.kitchen_orders || [],
      discount: 0,
    });

    setGstIncluded(true);
    setModalOpen(true);
  } catch (err) {
    console.error(err);
    alert("Failed to fetch bill details");
  }
};


  const handleFormChange = (field, value, index, type) => {
    if (type === "add_on") {
      const newAddOns = [...form.add_ons];
      newAddOns[index][field] = value;
      setForm({ ...form, add_ons: newAddOns });
    } else if (type === "kitchen") {
      const newKitchen = [...form.kitchen_orders];
      newKitchen[index][field] = value;
      setForm({ ...form, kitchen_orders: newKitchen });
    } else {
      setForm({ ...form, [field]: value });
    }
  };

  const addAddOn = () => setForm({ ...form, add_ons: [...form.add_ons, { name: "", qty: 1, price: 0 }] });
  const addKitchenOrder = () => setForm({ ...form, kitchen_orders: [...form.kitchen_orders, { item_name: "", quantity: 1, price: 0 }] });

  const removeAddOn = (index) => {
    const newAddOns = [...form.add_ons];
    newAddOns.splice(index, 1);
    setForm({ ...form, add_ons: newAddOns });
  };

  const removeKitchenOrder = (index) => {
    const newKitchen = [...form.kitchen_orders];
    newKitchen.splice(index, 1);
    setForm({ ...form, kitchen_orders: newKitchen });
  };

  useEffect(() => {
    fetchBills();
    fetchKitchenMenu();
  }, []);

  const fetchKitchenMenu = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/kitchen/items`);
      setMenuItems(res.data || []);
    } catch (err) {
      console.error("❌ Failed to fetch kitchen menu", err);
    }
  };
  useEffect(() => {
    fetchBills();
    fetchKitchenMenu();
    fetchAddOns();
  }, []);

  const fetchAddOns = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/addons`);
      setAvailableAddOns(res.data || []);
    } catch (err) {
      console.error("❌ Failed to fetch add-ons", err);
    }
  };



  const calculateSubtotal = () => {
    const addOnsTotal = form.add_ons.reduce((sum, a) => sum + Number(a.price || 0) * Number(a.qty || 1), 0);
    const kitchenTotal = form.kitchen_orders.reduce((sum, k) => sum + Number(k.price || 0) * Number(k.quantity || 1), 0);
    return Number(form.room_price || 0) + addOnsTotal + kitchenTotal;
  };

  const calculateTotal = () => {
    let subtotal = calculateSubtotal();
    subtotal -= Number(form.discount || 0);
    if (gstIncluded) subtotal += subtotal * GST_RATE;
    return subtotal.toFixed(2);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-[#0A1A2F]">Billing</h3>
      </div>

      {/* Loading */}
      {loading ? (
        <p className="text-gray-500">Loading bills...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-2xl shadow-sm border border-gray-200 divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Bill ID</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Booking ID</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Customer</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Room ID</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Total Amount</th>
                <th className="px-6 py-3 text-center text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {billings.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-gray-500">No bills found</td>
                </tr>
              )}
              {billings.map((b) => (
                <tr key={b.bill_id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 text-sm text-gray-900">{b.bill_id}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{b.booking_id}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{b.customer_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{b.room_id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-[#0A1A2F]">₹{b.total_amount}</td>
                  <td className="px-6 py-4 text-center flex justify-center gap-2">
                    <button
                      onClick={() => openModal(b)}
                      className="px-3 py-1 text-sm rounded-lg bg-[#0A1A2F] text-white hover:bg-[#14273F] transition"
                    >
                      Generate Bill
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-auto">
          <div className="relative bg-white w-full max-w-6xl rounded-2xl shadow-xl p-6 flex flex-col lg:flex-row gap-6">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-9 text-3xl font-light text-gray-500 hover:text-gray-800"
            >
              &times;
            </button>

            {/* Left Form */}
            <div className="flex-1 bg-gray-50 p-6 rounded-xl space-y-4 overflow-auto max-h-[80vh]">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-[#0A1A2F] text-lg">Edit Bill</h3>
              </div>

              {/* GST */}
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium text-gray-700">GST:</label>
                <select
                  value={gstIncluded ? "with" : "without"}
                  onChange={(e) => setGstIncluded(e.target.value === "with")}
                  className="border rounded-lg p-1 text-sm"
                >
                  <option value="with">With GST</option>
                  <option value="without">Without GST</option>
                </select>
              </div>

              {/* Room Price & Discount */}
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-700">Room Price</label>
                  <input
                    type="number"
                    value={form.room_price}
                    onChange={(e) => handleFormChange("room_price", Number(e.target.value))}
                    className="w-full border rounded-lg p-2 text-sm"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-700">Discount</label>
                  <input
                    type="number"
                    value={form.discount}
                    onChange={(e) => handleFormChange("discount", Number(e.target.value))}
                    className="w-full border rounded-lg p-2 text-sm"
                  />
                </div>
              </div>

              {/* Add-ons */}
              {/* Add-ons */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Add-ons</label>

                {/* Add button JUST BELOW label */}
                <button
                  onClick={() =>
                    setForm({
                      ...form,
                      add_ons: [...form.add_ons, { name: "", qty: 1, price: 0 }],
                    })
                  }
                  className="px-3 py-1 bg-[#0A1A2F] text-white rounded-lg hover:bg-[#14273F] text-sm w-fit"
                >
                  + Add Add-on
                </button>

                {/* Render add-ons ONLY if present */}
                {form.add_ons.map((a, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    {/* Dropdown */}
                    <select
                      value={a.name}
                      onChange={(e) => {
                        const selected = availableAddOns.find(
                          addon => addon.name === e.target.value
                        );

                        const updated = [...form.add_ons];
                        updated[i] = {
                          name: selected?.name || "",
                          qty: 1,
                          price: selected?.price || 0,
                        };

                        setForm({ ...form, add_ons: updated });
                      }}
                      className="flex-1 border rounded-lg p-2 text-sm"
                    >
                      <option value="">Select Add-on</option>
                      {availableAddOns
                        .filter(
                          addon =>
                            !form.add_ons.some(
                              (existing, idx) =>
                                existing.name === addon.name && idx !== i
                            )
                        )
                        .map(addon => (
                          <option key={addon.id} value={addon.name}>
                            {addon.name} — ₹{addon.price}
                          </option>
                        ))}
                    </select>

                    {/* Qty */}
                    <input
                      type="number"
                      min="1"
                      value={a.qty}
                      onChange={(e) =>
                        handleFormChange("qty", Number(e.target.value), i, "add_on")
                      }
                      className="w-16 border rounded-lg p-2 text-sm"
                    />

                    {/* Price */}
                    <input
                      type="number"
                      value={a.price}
                      readOnly
                      className="w-20 border rounded-lg p-2 text-sm bg-gray-100"
                    />

                    {/* Remove */}
                    <button
                      onClick={() => removeAddOn(i)}
                      className="px-2 py-1 text-white bg-red-500 rounded-lg hover:bg-red-600 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              {/* Kitchen Orders */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Kitchen Orders</label>
                {form.kitchen_orders.map((k,i)=>(
                  <div key={i} className="flex gap-2 mb-2">
                    <select
                      value={k.item_name}
                      onChange={(e) => {
                        const selected = menuItems.find(
                          item => item.name === e.target.value
                        );

                        const updated = [...form.kitchen_orders];
                        updated[i] = {
                          ...updated[i],
                          item_name: selected?.name || "",
                          price: selected?.price || 0
                        };

                        setForm({ ...form, kitchen_orders: updated });
                      }}
                      className="flex-1 border rounded-lg p-1 text-sm"
                    >
                      <option value="">Select Item</option>
                      {menuItems.map(item => (
                        <option key={item.id} value={item.name}>
                          {item.name} — ₹{item.price}
                        </option>
                      ))}
                    </select>

                    <input type="number" value={k.quantity} onChange={(e)=>handleFormChange("quantity",Number(e.target.value),i,"kitchen")} className="w-16 border rounded-lg p-1 text-sm" />
                    <input type="number" value={k.price} onChange={(e)=>handleFormChange("price",Number(e.target.value),i,"kitchen")} className="w-20 border rounded-lg p-1 text-sm" />
                    <button onClick={()=>removeKitchenOrder(i)} className="px-2 text-white bg-red-500 rounded-lg hover:bg-red-600 text-sm">Remove</button>
                  </div>
                ))}
                <button onClick={addKitchenOrder} className="px-2 py-1 bg-[#0A1A2F] text-white rounded-lg hover:bg-[#14273F] text-sm">+ Add Item</button>
              </div>
            </div>

            {/* Right Preview */}
            <div className="flex-1 bg-white p-6 rounded-xl shadow-sm overflow-auto max-h-[80vh] space-y-2">
              <h3 className="font-semibold text-[#0A1A2F] text-lg mb-2">Bill Preview</h3>
              <div className="text-sm text-gray-700 space-y-1">
                <p><b>Booking ID:</b> {selectedBill.booking_id}</p>
                <p><b>Customer:</b> {selectedBill.customer_name}</p>
                <p className="text-xs text-gray-500">
                  Customer ID: {selectedBill.customer_id}
                </p>

                <p><b>Room ID:</b> {selectedBill.room_id}</p>
                <p><b>Check-in:</b> {selectedBill.check_in}</p>
                <p><b>Check-out:</b> {selectedBill.check_out}</p>
                <hr className="my-2 border-gray-200" />
                <p><b>Room Price:</b> ₹{form.room_price}</p>
                <p><b>Add-ons:</b></p>
                <ul className="list-disc ml-5">
                  {form.add_ons.length ? form.add_ons.map((a,i)=><li key={i}>{a.name} × {a.qty} — ₹{a.price}</li>) : <li>None</li>}
                </ul>
                <p><b>Kitchen Orders:</b></p>
                <ul className="list-disc ml-5">
                  {form.kitchen_orders.length ? form.kitchen_orders.map((k,i)=><li key={i}>{k.item_name} × {k.quantity} — ₹{k.price}</li>) : <li>None</li>}
                </ul>
                <p><b>Discount:</b> ₹{form.discount}</p>
                <p><b>Subtotal:</b> ₹{calculateSubtotal().toFixed(2)}</p>
                {gstIncluded && (
                  <p>
                    <b>GST (18%):</b> ₹
                    {((calculateSubtotal() - form.discount) * GST_RATE).toFixed(2)}
                  </p>
                )}

                <p className="font-semibold text-[#0A1A2F] text-lg">Total: ₹{calculateTotal()}</p>
              </div>
              <button onClick={()=>window.print()} className="mt-4 w-full py-2 bg-[#0A1A2F] text-white rounded-lg hover:bg-[#14273F] transition">Print Bill</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
