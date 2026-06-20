"use client";
import React, { useState } from "react";
import InventoryCard from "./InventoryCard";

export default function AddInventoryModal({
  open,
  onClose,
  onAdd,
  isMaster,
  inventory = [],
}) {
  const [customImage, setCustomImage] = useState(null);
  const [name, setName] = useState("");
  const [threshold, setThreshold] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  // Find if item exists
  const existingItem = inventory.find(
    (item) => item.name.toLowerCase() === name.trim().toLowerCase()
  );
  const [updateCount, setUpdateCount] = useState(0);

  if (!open) return null;

  const hasUnsavedData = name || threshold || quantity || customImage;

  const clearForm = () => {
    setCustomImage(null);
    setName("");
    setThreshold("");
    setQuantity("");
    setPrice("");
    setError("");
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setCustomImage(ev.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !quantity || !threshold) {
      setError("Name, quantity and threshold are required.");
      return;
    }
    if (Number(quantity) < Number(threshold)) {
      setError("Quantity cannot be less than threshold quantity.");
      return;
    }
    setError("");
    const newItem = {
      image: customImage || "/skrew%20small.svg",
      name,
      threshold: Number(threshold),
      quantity: Number(quantity),
      price: price ? Number(price) : null,
    };
    onAdd(newItem);
    clearForm();
  };

  // New handler for updating count
  const handleUpdateCount = (e) => {
    e.preventDefault();
    if (!existingItem || !updateCount || isNaN(updateCount)) return;
    onAdd({
      ...existingItem,
      quantity: Number(existingItem.quantity) + Number(updateCount),
      updateOnly: true,
    });
    setUpdateCount(0);
    clearForm();
  };

  const handleClose = () => {
    if (hasUnsavedData) {
      setShowConfirm(true);
    } else {
      clearForm();
      onClose();
    }
  };

  const handleConfirmClose = () => {
    setShowConfirm(false);
    clearForm();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 transition-opacity duration-300 animate-fade-in overflow-y-auto py-4 px-4"
      style={{ backdropFilter: "blur(2px)" }}
    >
      <div className="relative w-full max-w-[420px] bg-white dark:dark-card rounded-xl p-4 md:p-5 shadow-2xl dark:dark-shadow border border-gray-200 dark:dark-border transform transition-transform duration-300 scale-100 animate-modal-in m-auto min-h-0">
        <button
          onClick={handleClose}
          className="absolute -top-2 -right-2 md:top-3 md:right-3 w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-white border-2 border-gray-300 text-xl font-bold text-gray-700 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-400 z-20 shadow-lg"
          aria-label="Close"
        >
          &times;
        </button>

        <div className="flex flex-col h-full max-h-[calc(100vh-2rem)] overflow-y-auto">
          <div className="flex items-center mb-4">
            <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:dark-text">
              Add Inventory Item
            </h2>
          </div>

          {/* If item exists, show update count UI */}
          {existingItem && (
            <form
              onSubmit={handleUpdateCount}
              className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200"
            >
              <div className="mb-2 text-sm text-blue-900 font-semibold">
                Item already exists:{" "}
                <span className="font-bold">{existingItem.name}</span>
              </div>
              <div className="mb-2 text-xs text-blue-700">
                Current Quantity:{" "}
                <span className="font-bold">{existingItem.quantity}</span>
              </div>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  min="1"
                  className="border rounded px-2 py-1 text-sm w-24"
                  value={updateCount}
                  onChange={(e) => setUpdateCount(e.target.value)}
                  placeholder="Add count"
                  required
                />
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 text-xs font-bold"
                >
                  Update Count
                </button>
              </div>
            </form>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 flex-1">
            <div>
              <label className="block font-medium mb-1 text-sm text-gray-800 dark:dark-text">
                Image
              </label>
              <div className="flex flex-col items-center gap-3">
                {customImage ? (
                  <div className="relative group">
                    <img
                      src={customImage}
                      alt="Uploaded"
                      className="w-24 h-24 object-cover rounded-lg border-2 border-blue-500 transition-transform duration-200"
                    />
                    {(
                      // Allow both master and slave to remove uploaded image
                      true
                    ) && (
                      <button
                        type="button"
                        onClick={() => setCustomImage(null)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
                        aria-label="Remove image"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-3 w-3"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    )}
                  </div>
                ) : (
                  <label
                    className={`w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center cursor-pointer bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 ${
                      ""
                    }`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                    <span className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Upload Image
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                      
                    />
                  </label>
                )}
              </div>
            </div>
            <div>
              <label className="block font-medium mb-1 text-sm text-gray-800 dark:dark-text">
                Name
              </label>
              <input
                type="text"
                className={`w-full border rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 dark:dark-input text-gray-900 dark:dark-text font-medium shadow-sm transition-all duration-150 text-sm ${
                  ""
                }`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="e.g. Hammer"
                
              />
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block font-medium mb-1 text-sm text-gray-800 dark:dark-text">
                  Threshold Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  className="w-full border rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 dark:dark-input text-gray-900 dark:dark-text font-medium shadow-sm transition-all duration-150 text-sm"
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  required
                  placeholder="e.g. 5"
                />
              </div>
              <div className="flex-1">
                <label className="block font-medium mb-1 text-sm text-gray-800 dark:dark-text">
                  Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  className="w-full border rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 dark:dark-input text-gray-900 dark:dark-text font-medium shadow-sm transition-all duration-150 text-sm"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                  placeholder="e.g. 10"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium mb-1 text-sm text-gray-800 dark:dark-text">
                Price per Unit (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="w-full border rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 dark:dark-input text-gray-900 dark:dark-text font-medium shadow-sm transition-all duration-150 text-sm"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 1500.00 per unit"
              />
            </div>
            {error && (
              <div className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg px-3 py-1.5 text-center font-medium text-xs shadow-sm animate-fade-in">
                {error}
              </div>
            )}
            <button
              type="submit"
              className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-2 rounded-lg shadow-lg transition-colors duration-200 text-sm tracking-tight border border-transparent dark:dark-btn dark:dark-btn-primary"
            >
              Add Item
            </button>
          </form>

          <div className="mt-4 animate-fade-in">
            <div className="text-xs text-gray-500 font-medium mb-2">
              Preview
            </div>
            <div className="transform scale-[0.85] origin-top -mx-6">
              <InventoryCard
                image={customImage || "/skrew%20small.svg"}
                name={name || "Inventory Name"}
                quantity={quantity || 0}
                lastUpdatedOn={new Date().toISOString().slice(0, 10)}
                lastUpdatedBy={"You"}
                lastUpdatedByName={"You"}
                threshold={threshold || 0}
                price={price || null}
                users={{}}
                onClick={() => {}}
                onMoveFolder={() => {}}
                onDelete={() => {}}
                folders={{}}
                currentFolderId={null}
                isMaster={false}
              />
            </div>
          </div>
        </div>
      </div>

      {showConfirm && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 transition-opacity duration-300 animate-fade-in px-4"
          style={{ backdropFilter: "blur(2px)" }}
        >
          <div className="w-full max-w-[340px] bg-white dark:dark-card rounded-xl p-4 shadow-2xl dark:dark-shadow border border-gray-200 dark:dark-border flex flex-col items-center transform transition-transform duration-300 scale-100 animate-modal-in">
            <div className="text-base font-bold text-gray-900 dark:dark-text mb-2 text-center">
              Are you sure you want to close this?
            </div>
            <div className="text-gray-500 dark:dark-text text-sm mb-3 text-center">
              You have unsaved changes. This will clear the form.
            </div>
            <div className="flex gap-3 w-full">
              <button
                onClick={handleConfirmClose}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-lg shadow transition-colors duration-200 dark:dark-btn dark:dark-btn-danger text-sm"
              >
                Yes, Close
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 dark:dark-text font-bold py-2 rounded-lg shadow transition-colors duration-200 dark:dark-btn text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Tailwind custom animations (add to your global CSS if not present):
// .animate-fade-in { @apply opacity-0 animate-[fadeIn_0.3s_ease-in_forwards]; }
// .animate-modal-in { @apply scale-95 animate-[modalIn_0.3s_ease-in_forwards]; }
// @keyframes fadeIn { to { opacity: 1; } }
// @keyframes modalIn { to { scale: 1; } }
