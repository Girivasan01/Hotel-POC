import { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import BookingTable from "./BookingTable";

export default function BookingList({
  bookings,
  loading,
  onDelete,
  onCheckoutSave,
}) {
  const [checkoutBooking, setCheckoutBooking] = useState(null);
  const [checkoutData, setCheckoutData] = useState({});
  const [kitchenOrders, setKitchenOrders] = useState([]);
  const [availableAddons, setAvailableAddons] = useState([]);

  const navigate = useNavigate();

  /* ===================== HELPERS ===================== */
  const normalize = (str) => str.toLowerCase().replace(/\s+/g, "_");

  const parseAddOns = (addOns) => {
    if (!addOns) return [];

    // Case 1: already array
    if (Array.isArray(addOns)) {
      return addOns.map((a) => {
        // normalize object → string
        if (typeof a === "object" && a !== null) {
          return a.description || a.label || "";
        }
        return a;
      });
    }

    // Case 2: JSON string
    if (typeof addOns === "string") {
      try {
        const parsed = JSON.parse(addOns);
        if (!Array.isArray(parsed)) return [];

        return parsed.map((a) => {
          if (typeof a === "object" && a !== null) {
            return a.description || a.label || "";
          }
          return a;
        });
      } catch {
        return [];
      }
    }

    return [];
  };

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "-";

  /* ===================== FETCH ADD-ONS ===================== */
  useEffect(() => {
    fetchAddons();
  }, []);

  const fetchAddons = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/addons`);
      setAvailableAddons(res.data || []);
    } catch (err) {
      console.error("Failed to fetch add-ons", err);
    }
  };

  /* ===================== CHECKOUT ===================== */
  const openCheckout = async (booking) => {
    if (!availableAddons.length) {
      alert("Add-ons are still loading");
      return;
    }

    const bookingAddons = parseAddOns(booking.add_ons);
    const addons = {};
    bookingAddons.forEach((name) => {
      const addon = availableAddons.find((a) => a.name === name);

      addons[name] = {
        label: name,
        price: addon ? Number(addon.price) : 0,
        selected: true, // ✅ AUTO SELECT
      };
    });

    /* ===================== FIX END ===================== */

    let kitchenData = [];
    try {
      const res = await axios.get(
        `${API_BASE_URL}/api/kitchen/orders?booking_id=${booking.id}`
      );
      kitchenData = res.data;
    } catch (err) {
      console.error(err);
      alert("Failed to fetch kitchen orders");
    }

    const checkInDate = new Date(booking.check_in);
    const checkOutDate = new Date();
    const stayDays = Math.max(
      Math.ceil((checkOutDate - checkInDate) / (1000 * 3600 * 24)),
      1
    );

    const roomTotal = booking.price * stayDays;
    const addonsArray = Object.values(addons || {});

    const addOnsTotal = addonsArray.reduce(
      (sum, a) => sum + (a.selected ? Number(a.price || 0) : 0),
      0
    );

    const kitchenTotal = kitchenData.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    setKitchenOrders(kitchenData);
    setCheckoutBooking(booking);
    setCheckoutData({
      check_out: new Date().toISOString().slice(0, 16),
      price: roomTotal,
      stayDays,
      add_ons: addons,
      addOnsTotal,
      kitchenTotal,
      totalAmount: roomTotal + addOnsTotal + kitchenTotal,
      status: booking.status,
    });
  };

  const toggleAddon = (key) => {
    const updated = {
      ...checkoutData.add_ons,
      [key]: {
        ...checkoutData.add_ons[key],
        selected: !checkoutData.add_ons[key].selected,
      },
    };

    const addOnsTotal = Object.values(updated).reduce(
      (sum, a) => sum + (a.selected ? a.price : 0),
      0
    );

    setCheckoutData((prev) => ({
      ...prev,
      add_ons: updated,
      addOnsTotal,
      totalAmount: prev.price + addOnsTotal + prev.kitchenTotal,
    }));
  };

  const confirmCheckout = async () => {
    try {
      // 🔧 FIX: send add-ons with price during checkout
      const finalAddOns = Object.values(checkoutData.add_ons)
        .filter((a) => a.selected)
        .map((a) => ({
          description: a.label,
          amount: a.price,
        }));

      await axios.post(
        ` ${API_BASE_URL}/api/bookings/${checkoutBooking.id}/checkout`,
        {
          check_out: checkoutData.check_out,
          add_ons: finalAddOns,
          kitchen_orders: kitchenOrders,
          total_amount: checkoutData.totalAmount,
        }
      );

      onDelete(checkoutBooking.id);
      setCheckoutBooking(null);
      setCheckoutData({});
      setKitchenOrders([]);
      navigate("/billing");
    } catch (err) {
      console.error(err);
      alert("Checkout failed");
    }
  };

  /* ===================== UI ===================== */
  if (loading) return <p className="text-gray-500">Loading bookings...</p>;

  if (!bookings?.length)
    return (
      <div className="text-center text-gray-500 mt-20">
        <p className="text-xl font-medium">No bookings found</p>
      </div>
    );

  return (
    <>
      <BookingTable
        bookings={bookings}
        parseAddOns={parseAddOns}
        formatDate={formatDate}
        onDelete={onDelete}
        onCheckout={openCheckout}
        onStatusChange={(id, status) => onCheckoutSave(id, { status })}
      />

      {/* ===================== CHECKOUT MODAL ===================== */}
      {checkoutBooking && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl max-w-2xl w-full">
            <h3 className="text-xl font-semibold mb-4">Check Out</h3>

            <p className="mb-2">Room total: ₹{checkoutData.price}</p>

            <p className="font-medium mb-2">Add-ons:</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {Object.entries(checkoutData.add_ons || {}).map(([k, v]) => (
                <button
                  key={k}
                  onClick={() => toggleAddon(k)}
                  className={`px-3 py-1 rounded ${
                    v.selected ? "bg-blue-600 text-white" : "bg-gray-200"
                  }`}
                >
                  {v.label} (₹{v.price})
                </button>
              ))}
            </div>

            {/* ===================== KITCHEN ORDERS ===================== */}
            {kitchenOrders.length > 0 && (
              <>
                <p className="font-medium mb-2 mt-4">Kitchen Orders:</p>

                <div className="flex flex-wrap gap-2 mb-3">
                  {kitchenOrders.map((item, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 rounded bg-green-100 text-green-800 text-sm"
                    >
                      {item.item_name} × {item.quantity} (₹
                      {item.price * item.quantity})
                    </span>
                  ))}
                </div>
              </>
            )}

            <p className="font-bold text-lg">
              Total: ₹{checkoutData.totalAmount}
            </p>

            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setCheckoutBooking(null)}
                className="border px-4 py-2 rounded"
              >
                Cancel
              </button>
              <button
                onClick={confirmCheckout}
                className="bg-[#0A1B4D]   text-white px-4 py-2 rounded"
              >
                Confirm Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
