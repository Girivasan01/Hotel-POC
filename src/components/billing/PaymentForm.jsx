import React, { useState } from "react";

export default function PaymentForm({ onPay, invoice }) {
  const [method, setMethod] = useState("Cash");

  const pay = () => {
    if (!invoice) return alert("No invoice");
    onPay({ ...invoice, paymentMethod: method, paidAt: new Date().toISOString() });
  };

  return (
    <div className="card p-4 rounded-xl">
      <div className="mb-3">
        <div className="text-sm text-white/60">Payment Method</div>
        <select value={method} onChange={e=>setMethod(e.target.value)} className="p-3 rounded-lg bg-white/5 w-full mt-2">
          <option>Cash</option>
          <option>UPI / Wallet</option>
          <option>Debit/Credit Card</option>
          <option>Bank Transfer</option>
        </select>
      </div>

      <div className="flex justify-end">
        <button onClick={pay} className="px-4 py-2 rounded-md bg-royal-900 text-white accent-gold">Mark Paid</button>
      </div>
    </div>
  );
}
