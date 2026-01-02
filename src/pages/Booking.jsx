import React, { useState, useEffect } from "react";
import Container from "../components/layout/Container";
import BookingList from "../components/booking/BookingList";
import BookingForm from "../components/booking/BookingForm";
import axios from "axios";
import { API_BASE_URL } from "../config";

export default function Booking() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);

  const API_BOOKINGS = `${API_BASE_URL}/api/bookings`;

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_BOOKINGS);
      setBookings(res.data);
    } catch (error) {
      console.error(error);
      alert("Failed to load bookings.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleSubmit = async (data) => {
    try {
      if (editingBooking) {
        await axios.put(`${API_BOOKINGS}/${editingBooking.id}`, data);
      } else {
        await axios.post(API_BOOKINGS, data);
      }

      setModalOpen(false);
      setEditingBooking(null);
      fetchBookings();
    } catch (err) {
      console.error(err);
      alert("Failed to save booking");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BOOKINGS}/${id}`);
      setBookings((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete booking");
    }
  };

  const handleCheckoutSave = async (id, updatedData) => {
    // Update local state immediately
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updatedData } : b))
    );

    // Update server
    try {
      await axios.put(`${API_BOOKINGS}/${id}`, updatedData);
    } catch (err) {
      console.error(err);
      alert("Failed to update booking");
    }
  };

  return (
    <Container>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-semibold text-royal-900">Bookings</h1>

        <button
          className="px-4 py-2 bg-[#0A1B4D] text-white rounded-lg shadow-md hover:bg-[#091642] transition-all"
          onClick={() => setModalOpen(true)}
        >
          Create Booking
        </button>
      </div>

      <BookingList
        bookings={bookings}
        loading={loading}
        onEdit={(b) => {
          setEditingBooking(b);
          setModalOpen(true);
        }}
        onDelete={handleDelete}
        onCheckoutSave={handleCheckoutSave} // ✅ Pass this down
      />

      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl shadow-xl relative">
            <BookingForm
              initialData={editingBooking}
              onSubmit={handleSubmit}
              onCancel={() => {
                setModalOpen(false);
                setEditingBooking(null);
              }}
            />
          </div>
        </div>
      )}
    </Container>
  );
}
