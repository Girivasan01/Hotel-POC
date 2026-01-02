import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";

export default function KitchenOrderList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [rooms, setRooms] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState("");
  const [selectedBooking, setSelectedBooking] = useState("");
  const [selectedItem, setSelectedItem] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [creatingOrder, setCreatingOrder] = useState(false);

  // Pagination states
  const rowsPerPage = 10;
  const [livePage, setLivePage] = useState(1);
  const [prevPage, setPrevPage] = useState(1);

  // Fetch orders
  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/kitchen/orders`);
      setOrders(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch kitchen orders");
    } finally {
      setLoading(false);
    }
  };

  // Fetch rooms and menu items for order form
  const fetchFormData = async () => {
    try {
      const roomsRes = await axios.get(`${API_BASE_URL}/api/rooms/active`);
      setRooms(roomsRes.data);

      const itemsRes = await axios.get(`${API_BASE_URL}/api/kitchen/items`);
      setMenuItems(itemsRes.data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch rooms or menu items");
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchFormData();
  }, []);

  // Update kitchen status
  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${API_BASE_URL}/api/kitchen/orders/${id}`, { status });
      setOrders(prev => prev.map(o => (o.id === id ? { ...o, status } : o)));
    } catch (err) {
      console.error(err);
      alert("Failed to update order status");
    }
  };

  // Create new order
  const createOrder = async () => {
  if (!selectedRoom || !selectedBooking || !selectedItem || quantity < 1) {
    return alert("Please select room, booking, item, and quantity");
  }

  console.log("ORDER PAYLOAD", {
    room_id: selectedRoom,
    booking_id: selectedBooking,
    item_id: selectedItem,
    quantity
  });


  try {
    setCreatingOrder(true);

    await axios.post(`${API_BASE_URL}/api/kitchen/orders`, {
      room_id: selectedRoom,
      booking_id: selectedBooking,
      item_id: selectedItem,
      quantity,
    });

    // ✅ REFRESH FULL DATA (fixes NaN + blank row)
    await fetchOrders();
    setLivePage(1);

    setSelectedRoom("");
    setSelectedBooking("");
    setSelectedItem("");
    setQuantity(1);

  } catch (err) {
    console.error(err);
    alert("Failed to create order");
  } finally {
    setCreatingOrder(false);
  }
};



  // Split orders
  const liveOrders = orders.filter(o => o.status !== "Served");
  const previousOrders = orders.filter(o => o.status === "Served");

  // Pagination logic
  const paginate = (data, page) => {
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    return data.slice(start, end);
  };

  const totalLivePages = Math.ceil(liveOrders.length / rowsPerPage);
  const totalPrevPages = Math.ceil(previousOrders.length / rowsPerPage);

  return (
    <div className="space-y-6">

      {/* ===== Create Order Form ===== */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold text-[#0A1A2F] mb-4">Create New Kitchen Order</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">

          {/* ROOM / BOOKING DROPDOWN */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">Room / Guest / Booking</label>
          <select
            value={selectedBooking}
            onChange={(e) => {
              const bookingCode = e.target.value;
              const booking = rooms.find(r => String(r.booking_code) === bookingCode); // ensure both are strings
              if (booking) {
                setSelectedRoom(booking.room_id);  
                setSelectedBooking(String(booking.booking_code)); // always store as string
              } else {
                setSelectedRoom("");
                setSelectedBooking("");
              }
            }}
            className="w-full px-3 py-2 border rounded-lg"
          >
            <option value="">Select Room</option>
            {rooms.map(r => (
              <option
                key={`${r.booking_code}-${r.customer_name}`}
                value={String(r.booking_code)}
              >
                Room {r.room_number} — {r.customer_name}
                (Customer #{r.customer_id}, Booking #{r.booking_code})
              </option>

            ))}
          </select>
        </div>


          {/* MENU ITEM */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">Menu Item</label>
            <select
              value={selectedItem}
              onChange={(e) => setSelectedItem(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="">Select Item</option>
              {menuItems.map(i => (
                <option key={i.id} value={i.id}>
                  {i.name} - ₹{i.price} ({i.stock} in stock)
                </option>
              ))}
            </select>
          </div>

          {/* QUANTITY */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">Quantity</label>
            <input
              type="number"
              value={quantity}
              min={1}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          {/* CREATE ORDER BUTTON */}
          <div>
            <button
              onClick={createOrder}
              disabled={creatingOrder}
              className="w-full px-4 py-2 bg-[#0A1B4D] text-white rounded-lg hover:bg-[#091642] transition"
            >
              {creatingOrder ? "Creating..." : "Add Order"}
            </button>
          </div>
        </div>
      </div>

      {/* ===== LIVE ORDERS ===== */}
      <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <h2 className="text-xl font-semibold text-[#0A1A2F] mb-4">Live Kitchen Orders</h2>

        {loading ? (
          <p className="text-gray-500">Loading kitchen orders...</p>
        ) : liveOrders.length === 0 ? (
          <p className="text-gray-500">No active kitchen orders</p>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="p-4 text-left">Room</th>
                  <th className="p-4 text-left">Guest</th>
                  <th className="p-4 text-left">Item</th>
                  <th className="p-4 text-left">Qty</th>
                  <th className="p-4 text-left">Price</th>
                  <th className="p-4 text-left">Total</th>
                  <th className="p-4 text-left">Kitchen Status</th>
                </tr>
              </thead>
              <tbody>
                {paginate(liveOrders, livePage).map(o => (
                  <tr key={o.id} className="border-t hover:bg-gray-50 transition">
                    <td className="p-4">{o.room_number}</td>
                    <td className="p-4">
                      {o.customer_name}
                      <div className="text-xs text-gray-400">
                        Booking #{o.booking_id}
                      </div>
                    </td>

                    <td className="p-4">{o.item_name}</td>
                    <td className="p-4">{o.quantity}</td>
                    <td className="p-4">₹{o.price}</td>
                    <td className="p-4 font-semibold">₹{o.quantity * o.price}</td>
                    <td className="p-4">
                      <select
                        value={o.status}
                        onChange={(e) => updateStatus(o.id, e.target.value)}
                        className="px-2 py-1 rounded-lg border text-sm"
                        disabled={o.status === "Served"}
                      >
                        <option>Pending</option>
                        <option>Preparing</option>
                        <option>Served</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-2 flex justify-end gap-2">
              <button
                disabled={livePage === 1}
                onClick={() => setLivePage(livePage - 1)}
                className="px-3 py-1 border rounded"
              >
                Prev
              </button>
              <span className="px-2 py-1">{livePage} / {totalLivePages}</span>
              <button
                disabled={livePage === totalLivePages}
                onClick={() => setLivePage(livePage + 1)}
                className="px-3 py-1 border rounded"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>

      {/* ===== PREVIOUS ORDERS ===== */}
      {previousOrders.length > 0 && (
        <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <h2 className="text-xl font-semibold text-[#0A1A2F] mb-4">Previous Orders</h2>

          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="p-4 text-left">Room</th>
                <th className="p-4 text-left">Guest</th>
                <th className="p-4 text-left">Item</th>
                <th className="p-4 text-left">Qty</th>
                <th className="p-4 text-left">Price</th>
                <th className="p-4 text-left">Total</th>
                <th className="p-4 text-left">Kitchen Status</th>
              </tr>
            </thead>
            <tbody>
              {paginate(previousOrders, prevPage).map(o => (
                <tr key={o.id} className="border-t hover:bg-gray-50 transition">
                  <td className="p-4">{o.room_number}</td>
                  <td className="p-4">{o.customer_name}</td>
                  <td className="p-4">{o.item_name}</td>
                  <td className="p-4">{o.quantity}</td>
                  <td className="p-4">₹{o.price}</td>
                  <td className="p-4 font-semibold">₹{o.quantity * o.price}</td>
                  <td className="p-4 text-gray-500">{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-2 flex justify-end gap-2">
            <button
              disabled={prevPage === 1}
              onClick={() => setPrevPage(prevPage - 1)}
              className="px-3 py-1 border rounded"
            >
              Prev
            </button>
            <span className="px-2 py-1">{prevPage} / {totalPrevPages}</span>
            <button
              disabled={prevPage === totalPrevPages}
              onClick={() => setPrevPage(prevPage + 1)}
              className="px-3 py-1 border rounded"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
