"use client";
import React, { useState, useEffect } from "react";

export default function EditInventoryModal({
  open,
  onClose,
  onSave,
  item,
  isMaster,
}) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [threshold, setThreshold] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  // Reset form when modal opens or item changes
  useEffect(() => {
    if (open && item) {
      setName(item.name || "");
      setQuantity(item.quantity?.toString() || "");
      setThreshold(item.threshold?.toString() || "");
      setPrice(item.price?.toString() || "");
      setImage(item.image || "");
      setImageFile(null);
      setError("");
    }
  }, [open, item]);

  if (!open || !item) return null;

  const hasUnsavedData =
    name !== item.name ||
    quantity !== item.quantity?.toString() ||
    threshold !== item.threshold?.toString() ||
    price !== (item.price?.toString() || "") ||
    image !== (item.image || "") ||
    imageFile;

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImage(ev.target.result);
      };
      reader.readAsDataURL(file);
      setImageFile(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    const numQuantity = Number(quantity);
    const numThreshold = Number(threshold);
    const numPrice = price ? Number(price) : null;

    if (isNaN(numQuantity) || numQuantity < 0) {
      setError("Quantity must be a valid number");
      return;
    }

    if (isNaN(numThreshold) || numThreshold < 0) {
      setError("Threshold must be a valid number");
      return;
    }

    if (numPrice !== null && (isNaN(numPrice) || numPrice < 0)) {
      setError("Price must be a valid number");
      return;
    }

    setError("");

    onSave({
      id: item.id,
      name: name.trim(),
      quantity: numQuantity,
      threshold: numThreshold,
      price: numPrice,
      image: imageFile ? image : image,
    });

    onClose();
  };

  const handleClose = () => {
    if (hasUnsavedData) {
      setShowConfirm(true);
    } else {
      onClose();
    }
  };

  const handleConfirmClose = () => {
    setShowConfirm(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 transition-opacity duration-300 animate-fade-in p-4"
      style={{ backdropFilter: "blur(2px)" }}
    >
      <div className="relative w-full max-w-md bg-white dark:dark-card rounded-xl p-6 shadow-2xl dark:dark-shadow border border-gray-200 dark:dark-border transform transition-transform duration-300 scale-100 animate-modal-in">
        <button
          onClick={handleClose}
          className="absolute -top-2 -right-2 w-8 h-8 flex items-center justify-center rounded-full bg-white border-2 border-gray-300 text-xl font-bold text-gray-700 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-400 z-20 shadow-lg"
          aria-label="Close"
        >
          &times;
        </button>

        <div className="mb-6">
          <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:dark-text">
            Edit Inventory Item
          </h2>
          <p className="text-sm text-gray-600 dark:dark-text mt-1">
            Update item details and settings
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:dark-text mb-2">
              Item Image
            </label>
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={image || "/skrew%20small.svg"}
                  alt="Item"
                  className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                />
                <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                  <span className="text-white text-xs">Change</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">
                  Click on the image to upload a new one
                </p>
              </div>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:dark-text mb-2">
              Item Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:dark-input"
              placeholder="Enter item name"
              maxLength={64}
              required
            />
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:dark-text mb-2">
              Quantity *
            </label>
            <input
              type="number"
              min="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:dark-input"
              placeholder="Enter quantity"
              required
            />
          </div>

          {/* Threshold */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:dark-text mb-2">
              Threshold *
            </label>
            <input
              type="number"
              min="0"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:dark-input"
              placeholder="Enter threshold"
              required
            />
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:dark-text mb-2">
              Price per Unit
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:dark-input"
              placeholder="Enter price (optional)"
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 px-3 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>

      {/* Confirmation Modal */}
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
                onClick={() => setShowConfirm(false)}
                className="flex-1 bg-gray-200 text-gray-800 font-semibold py-2 rounded-lg hover:bg-gray-300 transition-colors duration-200"
              >
                Continue Editing
              </button>
              <button
                onClick={handleConfirmClose}
                className="flex-1 bg-red-600 text-white font-semibold py-2 rounded-lg hover:bg-red-700 transition-colors duration-200"
              >
                Close Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
