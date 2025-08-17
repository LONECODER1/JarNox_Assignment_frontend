import React, { useState, useEffect } from "react";
import StockChartsComponent from "./components/StockChart";

function App() {
  const [companies, setCompanies] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await fetch("https://jarnox-assignment-backend.onrender.com/api/companies");
        const data = await response.json();
        setCompanies(data);
      } catch (err) {
        console.error("Error fetching companies:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  if (loading) return <div className="p-6">Loading companies...</div>;

  // Limit to first 10 companies for display
  const displayedCompanies = companies.slice(0, 10);

  return (
    <div className="flex min-h-screen bg-gray-100 overflow-hidden">
      {/* Left Sidebar */}
      <div className="w-80 bg-white shadow-lg flex flex-col p-6 h-screen">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">📊 Company Codes</h2>
        {/* Scrollable container for list only */}
        <div className="flex-1 overflow-y-auto">
          <ul className="space-y-3">
            {displayedCompanies.map((company) => (
              <li
                key={company.id}
                onClick={() => {
                  setSelectedId(company.id);
                  setSelectedStock(company.code);
                }}
                className={`flex justify-between items-center p-4 rounded-lg shadow-sm border transition-all cursor-pointer
                  ${selectedId === company.id
                    ? "bg-blue-100 border-blue-400"
                    : "bg-white border-gray-200 hover:shadow-md"
                  }`}
              >
                <span className="text-gray-500">{company.name}</span>
                <span className="font-semibold text-gray-700">{company.code}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6">
        {selectedStock ? (
          <StockChartsComponent stock={selectedStock} />
        ) : (
          <div className="text-gray-500">Select a company to view its stock chart.</div>
        )}
      </div>
    </div>
  );
}

export default App;
