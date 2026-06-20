import { useState } from "react";
import { ref, update, get, set } from "firebase/database";
import { db } from "./firebase";
import { v4 as uuidv4 } from "uuid";

export default function FolderManagementModal({
  isOpen,
  onClose,
  folders,
  inventory,
  setInventory,
  isMaster,
}) {
  const [moveToRoot, setMoveToRoot] = useState(true);
  const [folderToDelete, setFolderToDelete] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [editingFolder, setEditingFolder] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [error, setError] = useState("");

  const handleDeleteFolder = async (folderId) => {
    if (!isMaster || folders[folderId]?.name === "Drone Rangers") return;
    try {
      const updates = {};
      const itemsToUpdate = inventory.filter((item) => {
        return item.folderId === folderId;
      });

      itemsToUpdate.forEach((item) => {
        if (moveToRoot) {
          // Find the Drone Rangers root folder
          const rootFolderId = Object.entries(folders).find(
            ([id, folder]) => folder.name === "Drone Rangers" && !folder.parent
          )?.[0];
          updates[`inventory/${item.id}/folderId`] = rootFolderId || null;
        } else {
          updates[`inventory/${item.id}`] = null;
        }
      });

      updates[`folders/${folderId}`] = null;
      const dbRef = ref(db);
      await update(dbRef, updates);

      const invSnap = await get(ref(db, "inventory"));
      const invData = invSnap.exists() ? invSnap.val() : {};
      const updatedInventory = Object.entries(invData).map(([id, item]) => ({
        id,
        ...item,
        lastUpdatedByName: "System",
      }));
      setInventory(updatedInventory);
      setFolderToDelete(null);
      setIsConfirmOpen(false);
    } catch (error) {
      setError(`Failed to delete folder: ${error.message}`);
    }
  };

  const handleAddFolder = async () => {
    const trimmed = newFolderName.trim();
    if (
      !trimmed ||
      Object.values(folders).some((folder) => folder.name === trimmed)
    ) {
      setError("Folder name must be unique and not empty.");
      return;
    }
    try {
      const folderId = uuidv4();
      await set(ref(db, `folders/${folderId}`), {
        name: trimmed,
        createdAt: new Date().toISOString(),
        isDeletable: true,
      });
      setNewFolderName("");
      setError("");
    } catch (err) {
      setError("Failed to add folder.");
    }
  };

  const handleRenameFolder = async (folderId) => {
    const trimmed = renameValue.trim();
    if (
      !trimmed ||
      Object.values(folders).some(
        (folder) => folder.name === trimmed && folder.id !== folderId
      )
    ) {
      setError("Folder name must be unique and not empty.");
      return;
    }
    try {
      // Update folder name
      await set(ref(db, `folders/${folderId}`), {
        ...folders[folderId],
        name: trimmed,
      });
      setEditingFolder(null);
      setRenameValue("");
      setError("");
    } catch (err) {
      setError("Failed to rename folder.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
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
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Manage Folders
        </h2>
        <div className="mb-4 flex gap-2 items-center">
          <input
            type="text"
            className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Add new folder..."
            value={newFolderName}
            onChange={(e) => {
              setNewFolderName(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddFolder();
            }}
          />
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg"
            onClick={handleAddFolder}
          >
            Add Folder
          </button>
        </div>
        {error && <div className="text-red-600 mb-2 text-sm">{error}</div>}
        <div className="space-y-3">
          {Object.entries(folders).map(([folderId, folderData]) => (
            <div
              key={folderId}
              className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-200 transition-colors duration-200"
            >
              <div className="flex items-center gap-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-6 w-6 ${
                    folderData.name === "Drone Rangers"
                      ? "text-yellow-500"
                      : "text-blue-500"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                  />
                </svg>
                {editingFolder === folderId ? (
                  <>
                    <input
                      className="px-2 py-1 border rounded-lg text-sm mr-2"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRenameFolder(folderId);
                      }}
                      autoFocus
                    />
                    <button
                      className="text-green-600 font-bold mr-2"
                      onClick={() => handleRenameFolder(folderId)}
                    >
                      Save
                    </button>
                    <button
                      className="text-gray-500 font-bold"
                      onClick={() => {
                        setEditingFolder(null);
                        setRenameValue("");
                      }}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="font-semibold text-gray-900 mr-2">
                      {folderData.name}
                    </h3>
                    {isMaster &&
                      folderData.name !== "Drone Rangers" &&
                      folderData.isDeletable && (
                        <button
                          className="text-xs text-blue-600 hover:underline mr-2"
                          onClick={() => {
                            setEditingFolder(folderId);
                            setRenameValue(folderData.name);
                          }}
                        >
                          Rename
                        </button>
                      )}
                  </>
                )}
                <span className="ml-2 text-xs text-gray-500">
                  {
                    inventory.filter((item) => item.folderId === folderId)
                      .length
                  }{" "}
                  items
                </span>
              </div>
              {isMaster &&
                folderData.name !== "Drone Rangers" &&
                folderData.isDeletable && (
                  <button
                    onClick={() => {
                      setFolderToDelete(folderId);
                      setIsConfirmOpen(true);
                    }}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    title="Delete folder"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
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
                  </button>
                )}
            </div>
          ))}
        </div>
      </div>
      {/* Confirmation Modal */}
      {isConfirmOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Delete Folder
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the folder "
              {folders[folderToDelete]?.name || "Unknown"}"? This action cannot
              be undone.
            </p>
            <div className="mb-6">
              <label className="flex items-center gap-2 text-gray-700">
                <input
                  type="checkbox"
                  checked={moveToRoot}
                  onChange={(e) => setMoveToRoot(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                Move items to Drone Rangers folder
              </label>
              {!moveToRoot && (
                <p className="text-sm text-red-500 mt-2">
                  Warning: Items will be permanently deleted if not moved to
                  Drone Rangers
                </p>
              )}
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setFolderToDelete(null);
                  setIsConfirmOpen(false);
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteFolder(folderToDelete)}
                className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors duration-200"
              >
                Delete Folder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
