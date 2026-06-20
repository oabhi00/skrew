import React, { useState } from "react";

// Helper to count items in a folder (including subfolders)
function countItemsInFolder(folderId, hierarchy) {
  if (!hierarchy[folderId]) return 0;
  let count = hierarchy[folderId].items ? hierarchy[folderId].items.length : 0;

  // Count items in all subfolders
  if (hierarchy[folderId].children) {
    for (const child of hierarchy[folderId].children) {
      count += countItemsInFolder(child.id, hierarchy);
    }
  }
  return count;
}

export default function FolderTree({
  folder,
  hierarchy,
  level = 0,
  onAdd,
  onRename,
  onDelete,
  editing,
  setEditing,
  newName,
  setNewName,
  isMaster,
  selectedFolder,
  onSelectFolder,
  showFolderModal,
  expandedFolders,
  setExpandedFolders,
}) {
  const [showEdit, setShowEdit] = useState(false);
  const isSelected = selectedFolder === folder.id;
  const itemCount = countItemsInFolder(folder.id, hierarchy);
  const isExpanded = expandedFolders[folder.id] || false;
  const hasChildren = folder.children && folder.children.length > 0;

  return (
    <div style={{ marginLeft: level * 20 }} className="mb-1">
      <div
        className={`flex items-center gap-2 group rounded-lg px-2 py-1 ${
          isSelected
            ? "bg-blue-200/80 border border-blue-400 shadow"
            : "hover:bg-blue-50"
        } transition-all cursor-pointer`}
        onClick={() => onSelectFolder(folder.id)}
      >
        {hasChildren && (
          <button
            className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-blue-500 focus:outline-none"
            onClick={(e) => {
              e.stopPropagation();
              setExpandedFolders((prev) => ({
                ...prev,
                [folder.id]: !isExpanded,
              }));
            }}
            tabIndex={0}
            aria-label={isExpanded ? "Collapse" : "Expand"}
          >
            <svg
              className={`w-4 h-4 transition-transform ${
                isExpanded ? "rotate-90" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        )}
        {/* Folder icon and name */}
        <span className="font-semibold text-gray-900 flex items-center">
          <svg
            className="w-5 h-5 mr-1 text-yellow-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
            />
          </svg>
          {folder.name}
        </span>
        <span className="ml-2 text-xs text-gray-700 font-medium">
          ({itemCount})
        </span>

        {/* Action buttons */}
        <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isMaster && folder.isDeletable !== false && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(folder.id);
              }}
              className="p-1 text-red-500 hover:bg-red-100 rounded text-xs"
              title="Delete folder"
            >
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
            </button>
          )}
          {isMaster && folder.isDeletable !== false && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRename(folder.id, folder.name);
              }}
              className="p-1 text-blue-500 hover:bg-blue-100 rounded text-xs"
              title="Rename folder"
            >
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
            </button>
          )}
        </div>
      </div>

      {/* Add subfolder input */}
      {showEdit && (
        <div className="ml-6 mt-2 flex items-center gap-2">
          <input
            type="text"
            placeholder="New folder name..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onAdd(folder.id, newName);
                setShowEdit(false);
              } else if (e.key === "Escape") {
                setShowEdit(false);
                setNewName("");
              }
            }}
            className="px-2 py-1 border rounded text-sm"
            autoFocus
          />
          <button
            onClick={() => {
              onAdd(folder.id, newName);
              setShowEdit(false);
            }}
            className="px-2 py-1 bg-green-500 text-white rounded text-xs"
          >
            Add
          </button>
          <button
            onClick={() => {
              setShowEdit(false);
              setNewName("");
            }}
            className="px-2 py-1 bg-gray-500 text-white rounded text-xs"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Subfolders */}
      {isExpanded &&
        hasChildren &&
        folder.children.map((child) => (
          <FolderTree
            key={child.id}
            folder={child}
            hierarchy={hierarchy}
            level={level + 1}
            onAdd={onAdd}
            onRename={onRename}
            onDelete={onDelete}
            editing={editing}
            setEditing={setEditing}
            newName={newName}
            setNewName={setNewName}
            isMaster={isMaster}
            selectedFolder={selectedFolder}
            onSelectFolder={onSelectFolder}
            showFolderModal={showFolderModal}
            expandedFolders={expandedFolders}
            setExpandedFolders={setExpandedFolders}
          />
        ))}
    </div>
  );
}
