import React from "react";

export default function BillingSummary({ invoice }) {
  if (!invoice) return <div className="text-sm text-white/60">Select a bill to preview</div>;

  const { roomCharges = 0, addons = [], kitchen = [], taxes = 0, discount = 0 } = invoice;
  const kitchenTotal = kitchen.reduce((s,i)=>s + i.price * i.qty, 0);
  const addonsTotal = addons.reduce((s,a)=>s + a.price, 0);
  const subtotal = roomCharges + kitchenTotal + addonsTotal;
  const taxAmount = taxes;
  const total = subtotal + taxAmount - discount;

  return (
    <div className="card p-4 rounded-xl">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-lg font-semibold">Invoice #{invoice.billNo}</div>
          <div className="text-sm text-white/60">Guest: {invoice.customer?.name || "—"}</div>
          <div className="text-sm text-white/50 mt-2">{invoice.customer?.contact}</div>
        </div>

        <div className="text-right">
          <div className="text-sm text-white/60">Payment</div>
          <div className="font-semibold">{invoice.paymentMethod || "—"}</div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex justify-between"><div>Room Charges</div><div>₹{roomCharges}</div></div>
        <div className="flex justify-between"><div>Kitchen Orders</div><div>₹{kitchenTotal}</div></div>
        <div className="flex justify-between"><div>Add-ons</div><div>₹{addonsTotal}</div></div>
        <div className="flex justify-between"><div>Taxes</div><div>₹{taxAmount}</div></div>
        {discount>0 && <div className="flex justify-between"><div>Discount</div><div>- ₹{discount}</div></div>}
        <div className="border-t border-white/5 pt-3 flex justify-between font-semibold text-lg">
          <div>Total</div>
          <div>₹{total}</div>
        </div>
      </div>
    </div>
  );
}
