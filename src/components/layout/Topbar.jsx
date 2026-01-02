import { useState, useRef, useEffect } from "react";
import { LogOut, ChevronDown } from "lucide-react";
import auth from "../../auth/axiosInstance";
import { useAuth } from "../../hooks/useAuth";

export default function Topbar() {
  const { user, setUser } = useAuth();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = async () => {
    await auth.post("/auth/logout", {}, { withCredentials: true });
    setUser(null);
    window.location.replace("/login");
  };

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <div className="ml-64 w-[calc(100%-16rem)] bg-white shadow-sm py-4 px-8 flex justify-between items-center fixed top-0 z-40">
      {/* LEFT */}
      <div>
        <p className="text-sm text-gray-500">Welcome back</p>
        <h2 className="text-lg font-semibold text-[#0A1A2F]">
          {user?.role} • Webaac Hotel
        </h2>
      </div>

      {/* RIGHT */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setOpen((prev) => !prev)}
          className="flex items-center gap-3"
        >
          <span className="text-sm text-gray-600 font-medium">
            {user?.name}
          </span>

          <div className="bg-[#0A1A2F] text-white w-10 h-10 flex items-center justify-center rounded-full font-medium">
            {initials}
          </div>

          <ChevronDown
            size={18}
            className={`transition ${open ? "rotate-180" : ""}`}
          />
        </button>

        {/* DROPDOWN */}
        {open && (
          <div className="absolute right-0 mt-3 w-40  bg-[#0A1A2F] 
                     text-white hover:bg-[#0A1A2F] transition rounded-lg shadow-lg ">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-white"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
