"use client";
import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function UsageTrendsModal({ open, onClose, inventory }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedItem) {
      // Process logs to extract usage data
      const usageData = processUsageLogs(selectedItem.logs || []);
      setChartData(generateChartData(usageData));
    }
  }, [selectedItem]);

  // Process logs to extract dates and quantities
  const processUsageLogs = (logs) => {
    const usageData = [];
    logs.forEach(log => {
      if (log.includes('consumed')) {
        // Extract quantity and date from log message
        const match = log.match(/consumed (\d+) units.*on (\d+)-(\w+)-(\d+)/);
        if (match) {
          const [_, quantity, day, month, year] = match;
          usageData.push({
            date: `${day} ${month} ${year}`,
            quantity: parseInt(quantity),
          });
        }
      }
    });
    return usageData.sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  // Generate chart data from usage data
  const generateChartData = (usageData) => {
    return {
      labels: usageData.map(d => d.date),
      datasets: [
        {
          label: 'Units Consumed',
          data: usageData.map(d => d.quantity),
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          tension: 0.4,
        },
      ],
    };
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 transition-opacity duration-300 animate-fade-in overflow-y-auto py-4 px-4"
      style={{ backdropFilter: "blur(2px)" }}
    >
      <div className="relative w-full max-w-2xl bg-white dark:dark-card rounded-xl p-4 md:p-6 shadow-2xl dark:dark-shadow border border-gray-200 dark:dark-border transform transition-transform duration-300 scale-100 animate-modal-in min-h-0">
        <button
          onClick={onClose}
          className="absolute -top-2 -right-2 md:top-3 md:right-3 w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-white border-2 border-gray-300 text-xl font-bold text-gray-700 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-400 z-20 shadow-lg"
          aria-label="Close"
        >
          &times;
        </button>

        <div className="flex flex-col h-full max-h-[calc(100vh-2rem)] overflow-y-auto">
          <div className="flex items-center mb-4">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:dark-text">
                Usage Trends
              </h2>
            </div>
          </div>

          {error && (
            <div className="mb-4 bg-red-100 text-red-700 p-3 rounded-lg text-sm font-medium animate-fade-in">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 bg-green-100 text-green-700 p-3 rounded-lg text-sm font-medium animate-fade-in">
              {success}
            </div>
          )}

          {loading ? (
            <div className="text-center py-8 text-gray-500 dark:dark-text">
              Loading users...
            </div>
          ) : (
            <div className="space-y-4">
              {/* Item Selection */}
              <div className="mb-6">
                <label className="block font-medium mb-2 text-gray-800 dark:dark-text">
                  Select Item
                </label>
                <select
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 dark:dark-input text-gray-900 dark:dark-text font-medium shadow-sm"
                  value={selectedItem?.id || ''}
                  onChange={(e) => {
                    const item = inventory.find(i => i.id === e.target.value);
                    setSelectedItem(item);
                  }}
                >
                  <option value="">Choose an item...</option>
                  {inventory.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Chart Display */}
              {selectedItem && chartData && (
                <div className="bg-white dark:dark-card rounded-lg p-3 md:p-4 border border-gray-200 dark:dark-border">
                  <div className="mb-4">
                    <h3 className="text-base md:text-lg font-bold text-gray-900 dark:dark-text">
                      {selectedItem.name} - Usage History
                    </h3>
                    <p className="text-xs md:text-sm text-gray-500 dark:dark-text">
                      Current Quantity: {selectedItem.quantity}
                      {selectedItem.threshold && ` (Threshold: ${selectedItem.threshold})`}
                    </p>
                  </div>
                  <div className="h-[300px] md:h-[400px]">
                    <Line
                      data={chartData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'top',
                          },
                          title: {
                            display: false,
                          },
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                            title: {
                              display: true,
                              text: 'Units Consumed',
                            },
                          },
                          x: {
                            ticks: {
                              maxRotation: 45,
                              minRotation: 45
                            }
                          }
                        },
                      }}
                    />
                  </div>
                </div>
              )}

              {selectedItem && (!selectedItem.logs || selectedItem.logs.length === 0) && (
                <div className="text-center py-8 text-gray-500 dark:dark-text">
                  No usage data available for this item.
                </div>
              )}

              {!selectedItem && (
                <div className="text-center py-8 text-gray-500 dark:dark-text">
                  Select an item to view its usage trends.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 