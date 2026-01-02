import { useState } from "react";
import MenuList from "../components/kitchen/MenuList";
import MenuForm from "../components/kitchen/MenuForm";
import CategoryList from "../components/kitchen/CategoryList";
import KitchenOrderList from "../components/kitchen/KitchenOrderList";
import Container from "../components/layout/Container"; // Use your container for spacing

export default function Kitchen() {
  const [activeTab, setActiveTab] = useState("menu");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  return (
    <Container>
      <h1 className="text-3xl font-bold text-[#0A1A2F] mb-8">
        Kitchen / Restaurant Management
      </h1>

      {/* Tabs */}
      <div className="flex flex-wrap gap-4 mb-8">
        {["menu", "orders", "categories"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-xl font-semibold transition-all ${
              activeTab === tab
                ? "bg-[#0A1B4D] text-white shadow-lg"
                : "bg-white text-[#0A1B4D] border border-gray-200 hover:shadow-sm"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === "menu" && (
          <>
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setModalOpen(true);
                  setEditingItem(null);
                }}
                className="px-6 py-2 bg-[#0A1B4D] text-white rounded-xl shadow-md hover:bg-[#091642] transition-all"
              >
                Add Menu Item
              </button>
            </div>
            <MenuList
              onEdit={(item) => {
                setEditingItem(item);
                setModalOpen(true);
              }}
            />
          </>
        )}

        {activeTab === "orders" && <KitchenOrderList />}
        {activeTab === "categories" && <CategoryList />}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-3xl shadow-xl relative">
            <MenuForm
              initialData={editingItem}
              onSubmit={() => setModalOpen(false)}
              onCancel={() => setModalOpen(false)}
            />
          </div>
        </div>
      )}
    </Container>
  );
}
