import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Rooms from "./pages/Rooms";
import Customers from "./pages/Customers";
import Kitchen from "./pages/Kitchen";
import Billing from "./pages/Billing";
import Booking from "./pages/Booking";
import AddOns from "./pages/AddOns";
import Expenses from "./pages/Expenses";
import FinanceOverview from "./pages/FinanceOverview";
import ProtectedRoute from "./components/ProtectedRoute";

/* ==========================
   PROTECTED APP LAYOUT
========================== */
const AppLayout = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="flex min-h-screen bg-royal-50 text-royal-900">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <main className="p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/kitchen" element={<Kitchen />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/addons" element={<AddOns />} />
            <Route path="/expense" element={<Expenses />} />

            {/* ADMIN ONLY */}
            <Route
              path="/finance"
              element={
                <ProtectedRoute role="admin">
                  <FinanceOverview />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
};

/* ==========================
   ROOT APP
========================== */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* PUBLIC */}
          <Route path="/login" element={<Login />} />

          {/* PROTECTED */}
          <Route path="/*" element={<AppLayout />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
