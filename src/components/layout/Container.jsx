export default function Container({ children }) {
  return (
    <div className="ml-64 pt-24 p-8 min-h-screen bg-[#F5F6FA]">
      <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
        {children}
      </div>
    </div>
  );
}
