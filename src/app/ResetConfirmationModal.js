"use client";
import React from "react";

export default function ResetConfirmationModal({ open, onClose, onConfirm, loading }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 transition-opacity duration-300 animate-fade-in p-4"
      style={{ backdropFilter: "blur(2px)" }}
    >
      <div className="w-full max-w-md bg-white rounded-xl p-6 shadow-2xl border border-gray-200 flex flex-col items-center transform transition-transform duration-300 scale-100 animate-modal-in">
        <div className="text-xl font-bold text-red-600 mb-4 text-center">
          ⚠️ Reset All Data
        </div>
        <div className="text-gray-600 text-center mb-6">
          Are you absolutely sure you want to reset all data?
        </div>
        <div className="text-sm text-gray-500 text-center mb-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <div className="font-semibold text-red-800 mb-2">This will permanently delete:</div>
            <ul className="text-left space-y-1 text-red-700">
              <li>• All inventory items</li>
              <li>• All consumption records</li>
              <li>• All activity logs</li>
              <li>• All folder structures</li>
            </ul>
          </div>
          <div className="text-red-600 font-semibold">
            ⚠️ This action cannot be undone!
          </div>
        </div>
        <div className="flex gap-3 w-full">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 bg-gray-200 text-gray-800 font-semibold py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 bg-red-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-red-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Resetting...
              </>
            ) : (
              "Reset All Data"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
