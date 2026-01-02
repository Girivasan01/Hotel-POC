import { useState, useEffect } from "react";
import RoomCard from "./RoomCard";
import RoomForm from "./RoomForm";
import axios from "axios";
import { API_BASE_URL } from "../../config";

export default function RoomList() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);

  const API_ROOMS = `${API_BASE_URL}/api/rooms`;

  // Fetch Rooms
  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_ROOMS);
      setRooms(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch rooms");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // Add/Edit Submit
  const handleSubmit = async (roomData) => {
    try {
      if (editingRoom) {
        await axios.put(`${API_ROOMS}/${editingRoom.id}`, roomData);
      } else {
        await axios.post(API_ROOMS, roomData);
      }
      setModalOpen(false);
      setEditingRoom(null);
      fetchRooms();
    } catch (err) {
      console.error(err);
      alert("Failed to save room");
    }
  };

  // Delete Room
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_ROOMS}/${id}`);
      setRooms((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete room");
    }
  };

  return (
    <div className="p-8">

      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-semibold text-[#0A1A2F] tracking-wide">
          Room Management
        </h1>

        <button
          className="px-5 py-2 bg-[#0A1B4D] text-white rounded-lg shadow-md 
                     hover:bg-[#091642] transition-all duration-200"
          onClick={() => setModalOpen(true)}
        >
          Add Room
        </button>
      </div>

      {/* Room Content */}
      {loading ? (
        <p className="text-gray-500">Loading rooms...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : rooms.length === 0 ? (
        <div className="text-center text-gray-500 mt-20">
          <p className="text-xl font-medium">No rooms added yet</p>
          <p className="text-sm">Click "Add Room" to create one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              onEdit={(r) => {
                setEditingRoom(r);
                setModalOpen(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl shadow-xl relative">
            <RoomForm
              initialData={editingRoom}
              onSubmit={handleSubmit}
              onCancel={() => {
                setModalOpen(false);
                setEditingRoom(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
