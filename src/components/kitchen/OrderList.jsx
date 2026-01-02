import React from "react";

export default function OrderList({ orders = [], onUpdateStatus }) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">Active Orders</h3>
      <div className="grid gap-3">
        {orders.length === 0 && <div className="text-sm text-white/60">No active orders</div>}
        {orders.map(o => (
          <div key={o.id} className="card p-3 rounded-xl flex items-center justify-between">
            <div>
              <div className="font-medium">Room {o.room} • <span className="text-sm text-white/60">{new Date(o.createdAt).toLocaleString()}</span></div>
              <div className="text-sm text-white/60 mt-1">{o.items.map(i=>`${i.name} x${i.qty}`).join(" • ")}</div>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-sm">{o.status}</div>
              <button onClick={()=>onUpdateStatus(o.id, o.status === "Pending" ? "Preparing" : o.status === "Preparing" ? "Served" : "Served")} className="px-3 py-1 rounded-md bg-white/5">Advance</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
