import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BedDouble,
  CalendarCheck,
  Users,
  CookingPot,
  Receipt,
  Puzzle,
  Wallet,
  IndianRupee,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

export default function Sidebar() {
  const { user } = useAuth();
  const menuItems = [
    { name: "Dashboard", to: "/", icon: LayoutDashboard },
    { name: "Rooms", to: "/rooms", icon: BedDouble },
    { name: "Booking", to: "/booking", icon: CalendarCheck },
    { name: "Customers", to: "/customers", icon: Users },
    { name: "Kitchen", to: "/kitchen", icon: CookingPot },
    { name: "Billing", to: "/billing", icon: Receipt },
    { name: "Add-Ons", to: "/addons", icon: Puzzle },
    { name: "Expense Tracker", to: "/expense", icon: IndianRupee },
    ...(user?.role === "admin"
      ? [{ name: "Finance", to: "/finance", icon: Wallet }]
      : []),
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-[#0A1A2F] text-white flex flex-col px-5 py-6 shadow-xl z-50">
      {/* LOGO */}
      <div className="mb-10">
        <h1 className="text-2xl font-bold  tracking-wide leading-tight">
          <span className="text-white">Webaac</span>
          <span className="text-[#E8C878]">Solutions</span>
        </h1>
        <p className="text-xs text-gray-400 mt-1">Hotel Management</p>
      </div>

      {/* NAV */}
      <nav className="flex flex-col gap-1">
        {menuItems.map(({ name, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all
              ${
                isActive
                  ? "bg-[#E8C878] text-[#0A1A2F] shadow"
                  : "text-gray-300 hover:bg-white/10"
              }`
            }
          >
            <Icon className="w-5 h-5" />
            {name}
          </NavLink>
        ))}
      </nav>

      {/* FOOTER */}
      <div className="mt-auto pt-6 text-xs text-gray-500 border-t border-white/10">
        © Webaac Solutions
      </div>
    </aside>
  );
}
