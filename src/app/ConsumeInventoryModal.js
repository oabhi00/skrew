import React, { useState, useRef, useEffect } from "react";
import { useBarcode } from "next-barcode";
import html2canvas from "html2canvas";
import { ref, get } from "firebase/database";
import { db, auth } from "./firebase";

function PencilIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-2.828 0L9 13zm-6 6h6v-6H3v6z"
      />
    </svg>
  );
}

export function BarcodeModal({ open, onClose, item }) {
  if (!open || !item || !item.id || !item.name) return null;
  const modalRef = useRef(null);
  const exportBtnRef = useRef(null);
  // Generate a 16-digit code from the item id (pad or hash if needed)
  let code = item.id.replace(/[^0-9]/g, "");
  if (code.length < 16) {
    code = code.padEnd(16, "0");
  } else if (code.length > 16) {
    code = code.slice(0, 16);
  }
  // If item.id is not numeric, fallback to a hash
  if (!/^[0-9]+$/.test(code)) {
    code = (
      Array.from(item.id).reduce((acc, c) => acc + c.charCodeAt(0), 0) + ""
    )
      .padEnd(16, "0")
      .slice(0, 16);
  }
  const barcodeValue = code;
  const { inputRef } = useBarcode({
    value: barcodeValue,
    options: {
      format: "CODE128",
      width: 1.2,
      height: 40,
      displayValue: false,
      margin: 2,
    },
  });
  const CARD_SIZE_PX = 288; // 3 inches at 96dpi
  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 animate-fade-in"
      style={{ backdropFilter: "blur(2px)" }}
    >
      <div
        ref={modalRef}
        className="relative mx-auto shadow-2xl flex flex-col items-center"
        style={{
          background: "linear-gradient(135deg, #f8fafc 0%, #e0e7ef 100%)",
          border: "none",
          borderRadius: 20,
          width: CARD_SIZE_PX,
          maxWidth: CARD_SIZE_PX,
          minWidth: CARD_SIZE_PX,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          boxShadow: "0 8px 32px 0 rgba(31, 41, 55, 0.18)",
          padding: 0,
          position: "relative",
        }}
      >
        {/* Top: Company name */}
        <div
          style={{
            marginTop: 10,
            marginBottom: 4,
            width: "100%",
            textAlign: "center",
            fontSize: 13,
            color: "#374151",
            fontWeight: 900,
            letterSpacing: 1,
            fontFamily: "Inter, sans-serif",
            textShadow: "0 1px 2px #fff",
          }}
        >
          Drone Rangers India Pvt. Ltd
        </div>
        {/* Logo */}
        <img
          src="/skrew.png"
          alt="SKrew Logo"
          style={{
            height: 70,
            marginBottom: 4,
            marginTop: 0,
            filter: "drop-shadow(0 2px 8px #64748b22)",
          }}
        />
        {/* Product name */}
        <div
          style={{
            fontWeight: 900,
            fontSize: 15,
            color: "#1e293b",
            marginBottom: 2,
            textAlign: "center",
            maxWidth: "90%",
            fontFamily: "Inter, sans-serif",
            letterSpacing: 0.5,
          }}
        >
          {item.name}
        </div>
        {/* Barcode centered and larger */}
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            margin: 0,
            padding: 0,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              border: "1.5px solid #cbd5e1",
              padding: 6,
              margin: "8px 0 0 0",
              width: "90%",
              maxWidth: 180,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              boxShadow: "0 2px 8px 0 rgba(100,116,139,0.07)",
            }}
          >
            <svg
              ref={inputRef}
              style={{
                display: "block",
                margin: 0,
                width: "100%",
                height: 54,
                maxWidth: 160,
              }}
            />
          </div>
        </div>
        {/* Barcode number, visible and spaced */}
        <div
          style={{
            fontFamily: "monospace",
            fontSize: 14,
            color: "#0f172a",
            letterSpacing: 2,
            marginTop: 8,
            marginBottom: 6,
            textAlign: "center",
            fontWeight: 700,
            textShadow: "0 1px 2px #e0e7ef",
            background: "transparent",
          }}
        >
          {barcodeValue}
        </div>
        <button
          ref={exportBtnRef}
          onClick={async () => {
            if (!modalRef.current) return;
            const closeBtn = modalRef.current.querySelector(
              ".barcode-modal-close-btn"
            );
            if (closeBtn) closeBtn.style.display = "none";
            if (exportBtnRef.current)
              exportBtnRef.current.style.display = "none";
            const canvas = await html2canvas(modalRef.current, {
              backgroundColor: null,
            });
            if (closeBtn) closeBtn.style.display = "";
            if (exportBtnRef.current) exportBtnRef.current.style.display = "";
            const link = document.createElement("a");
            link.download = `${item.name || "barcode"}.png`;
            link.href = canvas.toDataURL();
            link.click();
          }}
          style={{
            marginTop: 4,
            padding: "5px 14px",
            background: "#2563eb",
            color: "#fff",
            fontWeight: 700,
            borderRadius: 10,
            boxShadow: "0 2px 8px 0 rgba(37,99,235,0.10)",
            fontSize: "0.9rem",
            outline: "none",
            border: "none",
            cursor: "pointer",
            transition: "background 0.2s",
            fontFamily: "Inter, sans-serif",
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = "#1d4ed8")}
          onMouseOut={(e) => (e.currentTarget.style.background = "#2563eb")}
        >
          Export as Image
        </button>
        <button
          onClick={onClose}
          className="barcode-modal-close-btn absolute top-3 right-3 w-10 h-10 flex items-center justify-center rounded-full"
          style={{
            border: "2px solid #d1d5db",
            background: "#fff",
            boxShadow: "0 2px 8px 0 rgba(0,0,0,0.10)",
            fontSize: "2rem",
            fontWeight: 700,
            color: "#374151",
            transition: "all 0.2s",
            zIndex: 20,
          }}
          aria-label="Close Barcode"
          onMouseOver={(e) => {
            e.currentTarget.style.background = "#ef4444";
            e.currentTarget.style.color = "#fff";
            e.currentTarget.style.borderColor = "#ef4444";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = "#fff";
            e.currentTarget.style.color = "#374151";
            e.currentTarget.style.borderColor = "#d1d5db";
          }}
        >
          &times;
        </button>
      </div>
    </div>
  );
}

export default function ConsumeInventoryModal({
  open,
  onClose,
  onConsume,
  onRemove,
  item,
  isMaster,
  users,
  onUpdate,
}) {
  if (!open || !item || !item.id || !item.name) return null;
  const [consumeQty, setConsumeQty] = useState("");
  const [error, setError] = useState("");
  const [showBarcode, setShowBarcode] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isReturn, setIsReturn] = useState(false);
  const [userConsumption, setUserConsumption] = useState(0);
  const [loading, setLoading] = useState(true);

  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState(item.name);
  const [editImage, setEditImage] = useState(item.image || "");
  const [editImageFile, setEditImageFile] = useState(null);
  const [editError, setEditError] = useState("");

  // Reset state when modal opens/closes
  useEffect(() => {
    if (open) {
      setConsumeQty("");
      setError("");
      setShowBarcode(false);
      setShowDeleteConfirm(false);
      setIsReturn(false);
    }
  }, [open]);

  // Fetch user's consumption when modal opens
  useEffect(() => {
    const fetchUserConsumption = async () => {
      if (!open || !item) return;
      try {
        setLoading(true);
        const consumptionRef = ref(
          db,
          `consumption/${item.id}/${auth.currentUser.uid}`
        );
        const snap = await get(consumptionRef);
        setUserConsumption(snap.exists() ? snap.val().total : 0);
      } catch (error) {
        console.error("Error fetching user consumption:", error);
        setUserConsumption(0);
      } finally {
        setLoading(false);
      }
    };
    fetchUserConsumption();
  }, [open, item]);

  useEffect(() => {
    setEditName(item.name);
    setEditImage(item.image || "");
    setEditImageFile(null);
    setEditError("");
  }, [item, open]);

  if (!open || !item) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const qty = Number(consumeQty);
    if (!qty || qty < 1) {
      setError("Enter a valid quantity");
      return;
    }
    if (!isReturn && qty > item.quantity) {
      setError("Cannot consume more than available");
      return;
    }
    if (isReturn && qty > userConsumption) {
      setError(
        `You can only return up to ${userConsumption} items that you've taken`
      );
      return;
    }
    setError("");
    onConsume(qty, isReturn);
    setConsumeQty("");
  };

  const handleClose = () => {
    setConsumeQty("");
    setError("");
    setShowDeleteConfirm(false);
    setIsReturn(false);
    onClose();
  };

  const handleRemove = () => {
    onRemove(item.id);
    handleClose();
  };

  const handleEditImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setEditImage(ev.target.result);
      reader.readAsDataURL(file);
      setEditImageFile(file);
    }
  };

  const handleEditSave = () => {
    if (!editName.trim()) {
      setEditError("Name cannot be empty");
      return;
    }
    // Optionally, upload image to storage and get URL here
    onUpdate &&
      onUpdate({
        id: item.id,
        newName: editName.trim(),
        newImage: editImageFile ? editImage : editImage, // For now, just use base64 or existing
      });
    setEditMode(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 transition-opacity duration-300 animate-fade-in"
      style={{ backdropFilter: "blur(2px)" }}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-gray-200 m-0 sm:m-4 flex flex-col"
        style={{
          maxHeight: "calc(100vh - 2rem)",
        }}
      >
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center rounded-full border border-gray-300 bg-white shadow hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400 z-20 transition-all"
          aria-label="Close"
        >
          <svg
            className="w-6 h-6 text-gray-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* Item Details Section */}
          <div>
            <div className="flex items-center gap-4">
              <div className="relative group">
                {editMode ? (
                  <>
                    <label className="block w-20 h-20 sm:w-24 sm:h-24 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors duration-200">
                      {editImage ? (
                        <img
                          src={editImage}
                          alt="Preview"
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <span className="text-xs text-gray-400">Upload</span>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleEditImageChange}
                      />
                    </label>
                  </>
                ) : (
                  item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-lg border border-gray-200 bg-gray-50 flex-shrink-0"
                    />
                  )
                )}
              </div>
              <div className="flex-1 min-w-0 flex items-center gap-2">
                {editMode ? (
                  <input
                    type="text"
                    className="text-xl sm:text-2xl font-bold text-gray-900 border-b border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 px-2 py-1 rounded"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={64}
                  />
                ) : (
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 truncate flex items-center">
                    {item.name}
                    {isMaster && (
                      <button
                        type="button"
                        className="ml-2 p-1 rounded-full hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                        onClick={() => setEditMode(true)}
                        title="Edit name or image"
                      >
                        <PencilIcon className="w-5 h-5 text-blue-500" />
                      </button>
                    )}
                  </h2>
                )}
              </div>
              {editMode && (
                <button
                  type="button"
                  className="ml-2 p-1 rounded-full hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-400 transition"
                  onClick={handleEditSave}
                  title="Save changes"
                >
                  <svg
                    className="w-5 h-5 text-green-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </button>
              )}
              {editMode && (
                <button
                  type="button"
                  className="ml-1 p-1 rounded-full hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-400 transition"
                  onClick={() => setEditMode(false)}
                  title="Cancel"
                >
                  <svg
                    className="w-5 h-5 text-red-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
            {editError && (
              <div className="text-xs text-red-600 mt-1">{editError}</div>
            )}

            {/* Item Stats */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-4 sm:mt-6">
              <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                <div className="text-xs sm:text-sm text-gray-500">
                  Available Quantity
                </div>
                <div className="text-lg sm:text-xl font-bold text-gray-900">
                  {item.quantity}
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                <div className="text-xs sm:text-sm text-gray-500">
                  Threshold
                </div>
                <div className="text-lg sm:text-xl font-bold text-gray-900">
                  {item.threshold}
                </div>
              </div>
            </div>

            {/* User Consumption Info */}
            <div className="mt-3 sm:mt-4 bg-blue-50 rounded-lg p-3 sm:p-4 border border-blue-100">
              <div className="text-xs sm:text-sm text-blue-700 font-medium">
                Your Current Usage
              </div>
              <div className="text-base sm:text-lg font-bold text-blue-900">
                {loading ? (
                  <span className="text-blue-400">Loading...</span>
                ) : (
                  `${userConsumption} units taken`
                )}
              </div>
            </div>

            {/* Last Updated Info */}
            <div className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500">
              <div>Last updated by: {item.lastUpdatedByName || "Unknown"}</div>
              <div>Last updated on: {item.lastUpdatedOn}</div>
            </div>
          </div>

          {/* Consumption History */}
          {item.consumptionHistory && (
            <div className="px-4 sm:px-6 py-3 bg-gray-50 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-900 mb-2">
                Recent Activity
              </h4>
              <div className="space-y-2">
                {item.consumptionHistory.slice(0, 5).map((record, idx) => {
                  const user = users[record.userId];
                  const userName =
                    user?.name || user?.email?.split("@")[0] || "Unknown";
                  const action = record.isReturn ? "returned" : "consumed";
                  return (
                    <div key={idx} className="text-sm text-gray-600">
                      <span className="font-medium">{userName}</span> {action}{" "}
                      <span className="font-medium">{record.quantity}</span>{" "}
                      items
                      <span className="text-gray-400 text-xs ml-1">
                        ({formatDateTime(record.timestamp)})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Consume/Return Form */}
          <form
            onSubmit={handleSubmit}
            className="mt-4 sm:mt-6 space-y-3 sm:space-y-4"
          >
            {/* Action Toggle */}
            <div className="flex rounded-lg overflow-hidden border border-gray-200">
              <button
                type="button"
                className={`flex-1 py-2 px-3 sm:px-4 text-xs sm:text-sm font-semibold transition-colors duration-200 ${
                  !isReturn
                    ? "bg-blue-600 text-white"
                    : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                }`}
                onClick={() => {
                  setIsReturn(false);
                  setError("");
                }}
              >
                Take from Inventory
              </button>
              <button
                type="button"
                className={`flex-1 py-2 px-3 sm:px-4 text-xs sm:text-sm font-semibold transition-colors duration-200 ${
                  isReturn
                    ? "bg-green-600 text-white"
                    : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                } ${
                  userConsumption === 0 ? "opacity-50 cursor-not-allowed" : ""
                }`}
                onClick={() => {
                  if (userConsumption > 0) {
                    setIsReturn(true);
                    setError("");
                  }
                }}
                disabled={userConsumption === 0}
              >
                Return to Inventory
              </button>
            </div>

            {/* Quantity Input */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                Quantity to {isReturn ? "Return" : "Take"}
              </label>
              <input
                type="number"
                min="1"
                max={isReturn ? userConsumption : item.quantity}
                value={consumeQty}
                onChange={(e) => setConsumeQty(e.target.value)}
                className="w-full px-3 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={`Enter quantity to ${
                  isReturn ? "return" : "take"
                }`}
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors duration-200 text-sm sm:text-base"
            >
              {isReturn ? "Return Items" : "Take Items"}
            </button>
          </form>
        </div>

        {/* Fixed Bottom Actions */}
        <div className="flex gap-3 p-4 sm:p-6 bg-white border-t border-gray-200 rounded-b-2xl">
          <button
            type="button"
            className="flex-1 min-w-[0] bg-gray-200 text-gray-800 font-semibold py-2 rounded-lg shadow transition-colors duration-200 border border-gray-300 hover:bg-gray-300 text-sm"
            onClick={() => setShowBarcode(true)}
          >
            Generate Barcode
          </button>
          {(
            // Allow both master and slave to remove items
            true
          ) && (
            <button
              type="button"
              className="flex-1 min-w-[0] bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg shadow transition-colors duration-200 text-sm"
              onClick={() => setShowDeleteConfirm(true)}
            >
              Remove Item
            </button>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 transition-opacity duration-300 animate-fade-in p-4">
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-2xl w-full max-w-md mx-auto">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
                Remove Item
              </h3>
              <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                Are you sure you want to remove "{item.name}" from inventory?
                This action cannot be undone.
              </p>
              <div className="flex gap-2 sm:gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-lg transition-colors duration-200 text-xs sm:text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRemove}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg transition-colors duration-200 text-xs sm:text-sm"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        )}

        <BarcodeModal
          open={showBarcode}
          onClose={() => setShowBarcode(false)}
          item={item}
        />
      </div>
    </div>
  );
}
