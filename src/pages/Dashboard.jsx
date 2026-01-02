import React, { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import {
  BedDouble,
  CreditCard,
  ClipboardList,
  PlusCircle,
  Receipt,
  DoorOpen,
  Soup,
} from "lucide-react";
import { API_BASE_URL } from "../config";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const NAVY = "#0A1A2F";
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalRooms: 0,
    occupiedRooms: 0,
    availableRooms: 0,
    maintenanceRooms: 0,
    todaysCheckins: 0,
    todaysCheckouts: 0,
    activeBookings: 0,
    todaysRevenue: 0,
    recentCheckins: [],
    bookingTrend: [],
    revenueByCategory: [],
    topMenuItems: [],
    kitchenStatus: [],
  });

  const COLORS = ["#0A1A2F", "#1C3A5D", "#3A5D7D", "#5D7F9D"];

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/dashboard/summary`)
      .then((res) => res.json())
      .then((data) => {
        let kitchenStatusArray = [];
        if (data.kitchenStatus) {
          kitchenStatusArray = Array.isArray(data.kitchenStatus)
            ? data.kitchenStatus
            : Object.entries(data.kitchenStatus).map(([status, count]) => ({ status, count }));
        }
        setStats((prev) => ({
          ...prev,
          ...data,
          kitchenStatus: kitchenStatusArray,
        }));
      })
      .catch(console.error);

    fetch(`${API_BASE_URL}/api/dashboard/bookings-trend?days=30`)
      .then((res) => res.json())
      .then((data) => setStats((prev) => ({ ...prev, bookingTrend: data || [] })))
      .catch(console.error);

    fetch(`${API_BASE_URL}/api/dashboard/revenue-by-category`)
      .then((res) => res.json())
      .then((data) => setStats((prev) => ({ ...prev, revenueByCategory: data || [] })))
      .catch(console.error);

    fetch(`${API_BASE_URL}/api/dashboard/top-menu-items`)
      .then((res) => res.json())
      .then((data) => setStats((prev) => ({ ...prev, topMenuItems: data || [] })))
      .catch(console.error);

    fetch(`${API_BASE_URL}/api/dashboard/kitchen-status`)
      .then((res) => res.json())
      .then((data) => setStats((prev) => ({ ...prev, kitchenStatus: data || [] })))
      .catch(console.error);
  }, []);

  const topCards = [
    {
      label: "Today's Occupancy",
      value: stats.totalRooms
        ? `${Math.round((stats.occupiedRooms / stats.totalRooms) * 100)}%`
        : "0%",
      icon: BedDouble,
    },
    {
      label: "Active Bookings",
      value: stats.activeBookings,
      icon: ClipboardList,
    },
    {
      label: "Pending Checkouts",
      value: stats.todaysCheckouts,
      icon: CreditCard,
    },

  ];

  const quickActions = [
    { label: "New Booking", icon: PlusCircle, link: "/booking" },
    { label: "Create Bill", icon: Receipt, link: "/billing" },
    { label: "Kitchen Order", icon: Soup, link: "/kitchen" },
  ];

  return (
    <Container title="Dashboard" subtitle="Hotel Overview">
      {/* KPI Cards */}
      <div className="grid lg:grid-cols-3 gap-5 mt-4">
        {topCards.map((card, idx) => (
          <div
            key={idx}
            className="p-6 rounded-2xl bg-white shadow-md border"
            style={{ borderColor: NAVY + "30" }}
          >
            <div className="flex items-center justify-between">
              <div className="text-sm" style={{ color: NAVY + "99" }}>
                {card.label}
              </div>
              <card.icon style={{ color: NAVY + "80" }} className="w-5 h-5" />
            </div>
            <div className="text-3xl font-bold pt-2" style={{ color: NAVY }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Recent Check-ins & Quick Actions */}
      <div className="mt-8 grid md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white shadow-md border" style={{ borderColor: NAVY + "30" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold" style={{ color: NAVY }}>
              Recent Check-ins
            </h3>
            <DoorOpen className="w-5 h-5" style={{ color: NAVY + "70" }} />
          </div>
          <ul className="mt-4 space-y-3">
            {stats.recentCheckins.length > 0 ? (
              stats.recentCheckins.map((item, idx) => (
                <li key={idx} className="text-sm border-b pb-2" style={{ color: NAVY + "99", borderColor: NAVY + "15" }}>
                  <span className="font-medium" style={{ color: NAVY }}>
                    {item.name}
                  </span>{" "}
                  — Room {item.room} — {item.date}
                </li>
              ))
            ) : (
              <li className="text-sm text-gray-400">No recent check-ins</li>
            )}
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-white shadow-md border" style={{ borderColor: NAVY + "30" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold" style={{ color: NAVY }}>
              Quick Actions
            </h3>
            <ClipboardList className="w-5 h-5" style={{ color: NAVY + "70" }} />
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {quickActions.map((btn, index) => (
              <button
                key={index}
                onClick={() => navigate(btn.link)}
                className="flex flex-col items-center justify-center p-4 rounded-xl shadow-sm border hover:opacity-90 transition"
                style={{ background: NAVY, color: "white", borderColor: NAVY + "50" }}
              >
                <btn.icon className="w-6 h-6 mb-2 text-white" />
                <span className="text-xs text-white">{btn.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Charts (same as before, no change) */}
      {/* ... (LineChart, BarChart, PieChart) */}
    </Container>
  );
}
