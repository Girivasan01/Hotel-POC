import React, { useState } from "react";

export default function OrderForm({ onPlace, initialRoom }) {
  const [room, setRoom] = useState(initialRoom || "");
  const [items, setItems] = useState([]); // {id,name,price,qty}

  const addItem = (menuItem) => {
    setItems(prev => {
      const exists = prev.find(p=>p.id===menuItem.id);
      if (exists) return prev.map(p=>p.id===menuItem.id?{...p, qty: p.qty+1}:p);
      return [...prev, {...menuItem, qty:1}];
    });
  };

  const changeQty = (id, delta) =>
    setItems(prev => prev.map(i => i.id===id ? {...i, qty: Math.max(1, i.qty + delta)} : i));

  const place = () => {
    if (!room) return alert("Enter room number");
    if (!items.length) return alert("Add items");
    onPlace({ id: Date.now(), room, items, status: "Pending", createdAt: new Date().toISOString() });
    setItems([]);
    setRoom("");
  };

  const total = items.reduce((s,i)=>s + i.price * i.qty, 0);

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <input placeholder="Room number" value={room} onChange={e=>setRoom(e.target.value)} className="p-3 rounded-lg bg-white/5" />
        <div className="flex-1 text-right">
          <div className="text-sm text-white/60">Total</div>
          <div className="font-semibold text-xl">₹{total}</div>
        </div>
      </div>

      <div className="space-y-2">
        {items.map(it => (
          <div key={it.id} className="flex items-center justify-between card p-2 rounded-lg">
            <div>
              <div className="font-medium">{it.name}</div>
              <div className="text-sm text-white/60">₹{it.price} • Qty: {it.qty}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={()=>changeQty(it.id, -1)} className="px-2 py-1 rounded-md bg-white/5">-</button>
              <button onClick={()=>changeQty(it.id, 1)} className="px-2 py-1 rounded-md bg-white/5">+</button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 justify-end">
        <button onClick={place} className="px-4 py-2 rounded-md bg-royal-900 text-white accent-gold">Place Order</button>
      </div>

      {/* Expose method for MenuList to add into current order */}
      <div style={{display:"none"}} data-add={JSON.stringify(addItem)} />
    </div>
  );
}
