import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import {
    Chart as ChartJS,
    LineElement,
    CategoryScale,
    LinearScale,
    PointElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Title, Tooltip, Legend);

export default function StockChartsComponent({ stock }) {
    const [charts, setCharts] = useState({ yearly: null, monthly: null, weekly: null });
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch(`https://jarnox-assignment-backend.onrender.com/api/stock/history?stock=${stock}`);
                const json = await res.json();

                const yearly = json.yearly || [];
                const monthly = json.monthly || [];
                const weekly = json.weekly || [];

                const makeChart = (data, label, color) => {
                    if (!Array.isArray(data) || data.length === 0) return null;
                    return {
                        labels: data.map((d) => new Date(d.date).toLocaleDateString()),
                        datasets: [
                            {
                                label,
                                data: data.map((d) => d.close),
                                borderColor: color,
                                backgroundColor: `${color}33`,
                                fill: true,
                                tension: 0.3,
                                pointRadius: 2,
                            },
                        ],
                    };
                };

                const allPrices = yearly.map((d) => d.close);
                const avgVol =
                    yearly.reduce((acc, d) => acc + (d.volume || 0), 0) / (yearly.length || 1);
                const high52 = Math.max(...allPrices);
                const low52 = Math.min(...allPrices);

                setCharts({
                    yearly: makeChart(yearly, "Closing Price (Last Year)", "rgba(75,192,192,1)"),
                    monthly: makeChart(monthly, "Closing Price (Last Month)", "rgba(255,99,132,1)"),
                    weekly: makeChart(weekly, "Closing Price (Last 7 Days)", "rgba(54,162,235,1)"),
                });

                setStats({
                    high52,
                    low52,
                    avgVol: Math.round(avgVol),
                });
            } catch (err) {
                console.error(err);
                setError("Failed to load stock data");
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [stock]);

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: true, position: "top" },
            tooltip: { mode: "index", intersect: false },
        },
        scales: {
            x: { display: true, title: { display: true, text: "Date" } },
            y: { display: true, title: { display: true, text: "Price ($)" } },
        },
    };

    if (loading) return <p>Loading charts...</p>;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="w-full max-w-7xl mx-auto p-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Stats */}
                {stats && (
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 h-64 flex flex-col">
                        <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200 flex items-center gap-2">
                            <span className="text-2xl">📌</span>
                            Stock Statistics
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-md border border-gray-100 dark:border-gray-600">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-lg">📈</span>
                                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">52-Week High</span>
                                </div>
                                <span className="text-lg font-bold text-green-600 dark:text-green-400">
                                    ${stats.high52.toFixed(2)}
                                </span>
                            </div>
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-md border border-gray-100 dark:border-gray-600">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-lg">📉</span>
                                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">52-Week Low</span>
                                </div>
                                <span className="text-lg font-bold text-red-600 dark:text-red-400">
                                    ${stats.low52.toFixed(2)}
                                </span>
                            </div>
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-md border border-gray-100 dark:border-gray-600">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-lg">📊</span>
                                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Avg Volume (1Y)</span>
                                </div>
                                <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                                    {stats.avgVol.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Yearly Chart */}
                {charts.yearly && (
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden h-64">
                        <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-2">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                <span className="text-xl">📉</span>
                                Last Year Performance
                            </h2>
                        </div>
                        <div className="p-4 h-48">
                            <Line data={charts.yearly} options={options} />
                        </div>
                    </div>
                )}

                {/* Monthly Chart */}
                {charts.monthly && (
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden h-64">
                        <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-4 py-2">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                <span className="text-xl">📈</span>
                                Last Month
                            </h2>
                        </div>
                        <div className="p-3 h-48">
                            <Line data={charts.monthly} options={options} />
                        </div>
                    </div>
                )}

                {/* Weekly Chart */}
                {charts.weekly && (
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden h-64">
                        <div className="bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                <span className="text-xl">📊</span>
                                Last 7 Days
                            </h2>
                        </div>
                        <div className="p-3 h-48">
                            <Line data={charts.weekly} options={options} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
