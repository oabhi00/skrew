import React, { useState, useEffect } from "react";

export default function InventoryCard({
  image,
  name,
  quantity,
  lastUpdatedOn,
  lastUpdatedBy,
  lastUpdatedByName,
  onClick,
  threshold,
  price,
  users,
  onMoveFolder,
  folders,
  currentFolderId,
  onEdit,
  onDelete,
  isMaster,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isLowStock = threshold && quantity <= threshold;

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuOpen) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener("click", handleClickOutside);
    }

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [menuOpen]);
  const lastUpdatedByUser =
    users[lastUpdatedBy]?.name ||
    users[lastUpdatedBy]?.email?.split("@")[0] ||
    "Unknown";

  const handleClick = (e) => {
    e.preventDefault();
    if (onClick) {
      onClick(e);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`bg-white dark:dark-card rounded-xl shadow-md dark:dark-shadow p-4 flex flex-row items-center gap-4 w-full max-w-md border border-gray-200 dark:dark-border hover:shadow-lg transition-all duration-200 mx-auto cursor-pointer transform hover:scale-[1.02] ${
        isLowStock ? "border-l-4 border-l-red-500" : ""
      }`}
    >
      <img
        src={image || "/skrew%20small.svg"}
        alt={name}
        className="w-20 h-20 object-cover rounded-lg border border-gray-100 dark:dark-border bg-gray-50 flex-shrink-0"
      />
      <div className="flex-1 flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <div className="text-xl font-bold text-gray-900 dark:dark-text">
            {name}
          </div>
          <div className="relative">
            <button
              className="p-2 rounded-full hover:bg-gray-100 focus:outline-none"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen((v) => !v);
              }}
              aria-label="More options"
            >
              <svg
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                className="w-5 h-5 text-gray-500"
              >
                <circle cx="5" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="19" cy="12" r="2" />
              </svg>
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
                {(
                  // Allow both master and slave to edit items via modal
                  true
                ) && (
                  <button
                    className="w-full text-left px-3 py-2 hover:bg-blue-50 text-sm text-gray-700 border-b border-gray-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onEdit && onEdit();
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                      Edit Item
                    </div>
                  </button>
                )}
                {(
                  // Allow both master and slave to delete items
                  true
                ) && (
                  <button
                    className="w-full text-left px-3 py-2 hover:bg-red-50 text-sm text-red-600 border-b border-gray-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onDelete && onDelete();
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                      Delete Item
                    </div>
                  </button>
                )}
                <div className="px-3 py-2 text-xs font-semibold text-gray-500 border-b border-gray-100">
                  Move to Folder
                </div>
                {folders &&
                  Object.entries(folders).map(([folderId, folder]) => (
                    <button
                      key={folderId}
                      className={`w-full text-left px-3 py-2 hover:bg-blue-50 text-sm ${
                        currentFolderId === folderId
                          ? "bg-blue-100 text-blue-800 font-medium"
                          : "text-gray-700"
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuOpen(false);
                        onMoveFolder && onMoveFolder(folderId, folder.name);
                      }}
                      disabled={currentFolderId === folderId}
                    >
                      {folder.name}
                      {currentFolderId === folderId && (
                        <span className="ml-2 text-xs text-blue-600">
                          (Current)
                        </span>
                      )}
                    </button>
                  ))}
                {(!folders || Object.keys(folders).length === 0) && (
                  <div className="px-3 py-2 text-sm text-gray-500">
                    No folders available
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="text-gray-700 dark:dark-text font-medium flex items-center gap-2">
          Quantity: <span className="font-bold">{quantity}</span>
          {isLowStock && (
            <span className="text-red-500 text-sm font-medium">
              (Low Stock)
            </span>
          )}
        </div>
        {price !== null && price !== undefined && (
          <div className="text-gray-700 dark:dark-text font-medium">
            <div className="flex items-center gap-2 text-sm">
              <span>Unit: </span>
              <span className="font-bold text-green-600">
                ₹{price.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span>Total: </span>
              <span className="font-bold text-blue-600">
                ₹{(price * quantity).toLocaleString()}
              </span>
            </div>
          </div>
        )}
        <div className="text-gray-500 text-sm">
          Last updated on: {lastUpdatedOn}
        </div>
        <div className="text-gray-500 text-sm">
          Last updated by:{" "}
          <span className="font-semibold">{lastUpdatedByUser}</span>
        </div>
      </div>
    </div>
  );
}
