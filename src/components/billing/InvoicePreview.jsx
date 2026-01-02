import React from "react";

export default function InvoicePreview({ invoice }) {
  if (!invoice) return <div className="text-sm text-white/60">No invoice selected</div>;

  const kitchenTotal = invoice.kitchen?.reduce((s,i)=>s + i.price * i.qty, 0) || 0;
  const addonsTotal = invoice.addons?.reduce((s,a)=>s + a.price, 0) || 0;
  const subtotal = invoice.roomCharges + kitchenTotal + addonsTotal;
  const total = subtotal + (invoice.taxes || 0) - (invoice.discount || 0);

  return (
    <div className="card p-4 rounded-xl">
      <div className="flex justify-between items-center">
        <div>
          <div className="text-2xl font-bold">Webaac Hotel</div>
          <div className="text-sm text-white/60">Invoice #{invoice.billNo}</div>
        </div>
        <div className="text-right">
          <div className="text-sm">Date</div>
          <div className="font-medium">{new Date().toLocaleString()}</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <div className="text-sm text-white/60">Billed To</div>
          <div className="font-medium">{invoice.customer?.name}</div>
          <div className="text-sm text-white/60">{invoice.customer?.contact}</div>
        </div>

        <div>
          <div className="text-sm text-white/60">Room</div>
          <div className="font-medium">{invoice.room}</div>
          <div className="text-sm text-white/60">Payment: {invoice.paymentMethod}</div>
        </div>
      </div>

      <div className="mt-4">
        <table className="w-full text-left text-sm">
          <thead className="text-white/60">
            <tr>
              <th className="pb-2">Description</th>
              <th className="pb-2">Qty</th>
              <th className="pb-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Room Charges</td><td>—</td><td className="text-right">₹{invoice.roomCharges}</td>
            </tr>
            {invoice.kitchen?.map((k, i) => (
              <tr key={i}><td>{k.name}</td><td>{k.qty}</td><td className="text-right">₹{k.price * k.qty}</td></tr>
            ))}
            {invoice.addons?.map((a, i) => (
              <tr key={i}><td>{a.name}</td><td>1</td><td className="text-right">₹{a.price}</td></tr>
            ))}
            <tr className="border-t border-white/6">
              <td colSpan="2" className="pt-2">Subtotal</td><td className="text-right pt-2">₹{subtotal}</td>
            </tr>
            <tr>
              <td colSpan="2">Taxes</td><td className="text-right">₹{invoice.taxes || 0}</td>
            </tr>
            {invoice.discount > 0 && (
              <tr>
                <td colSpan="2">Discount</td><td className="text-right">- ₹{invoice.discount}</td>
              </tr>
            )}
            <tr className="font-semibold text-lg border-t border-white/6">
              <td colSpan="2" className="pt-3">Total</td><td className="text-right pt-3">₹{total}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
