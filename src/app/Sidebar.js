import React, { useRef, useState } from 'react';
import { FolderIcon, Squares2X2Icon, ArrowLeftOnRectangleIcon, ArrowRightOnRectangleIcon, UserGroupIcon, TrashIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';

export default function Sidebar({
  folders = {},
  expandedFolders = {},
  setExpandedFolders = () => {},
  onSelectFolder = () => {},
  onSelectDashboard = () => {},
  open = true,
  setOpen = () => {},
  onExport = () => {},
  onImport = () => {},
  onManageFolders = () => {},
  isMaster = false,
  onAccountControl = () => {},
  onReset = () => {},
}) {
  const sidebarRef = useRef();
  const [showComingSoon, setShowComingSoon] = useState(false);

  return (
    <aside
      ref={sidebarRef}
      className={`fixed top-4 left-4 h-[92vh] z-40 bg-white/60 backdrop-blur-lg shadow-2xl border border-gray-200 rounded-2xl transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} w-64 flex flex-col font-poppins`}
      style={{boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)'}}
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <span className="flex items-center gap-2">
          <Image src="/skrew-logo.svg.png" alt="SKrew Logo" width={88} height={88} className="rounded-full" />
        </span>
        <button
          className="p-2 rounded hover:bg-blue-100 transition-colors"
          onClick={() => setOpen(false)}
          title="Close Sidebar"
        >
          <ArrowLeftOnRectangleIcon className="w-6 h-6 text-gray-400" />
        </button>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        <button
          className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-gray-800 font-semibold hover:bg-gradient-to-r hover:from-blue-100 hover:to-blue-50 hover:text-blue-700 transition-all shadow-sm"
          onClick={onSelectDashboard}
        >
          <Squares2X2Icon className="w-5 h-5 text-blue-500" />
          Dashboard
        </button>
        <button
          className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-gray-800 font-semibold hover:bg-gradient-to-r hover:from-yellow-100 hover:to-yellow-50 hover:text-yellow-700 transition-all shadow-sm"
          onClick={onManageFolders}
        >
          <FolderIcon className="w-5 h-5 text-yellow-500" />
          Manage Folders
        </button>
        {isMaster && (
          <button
            className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-gray-800 font-semibold hover:bg-gradient-to-r hover:from-pink-100 hover:to-pink-50 hover:text-pink-700 transition-all shadow-sm"
            onClick={onAccountControl}
          >
            <UserGroupIcon className="w-5 h-5 text-pink-500" />
            Account Control
          </button>
        )}
        <button
          className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-gray-800 font-semibold hover:bg-gradient-to-r hover:from-green-100 hover:to-green-50 hover:text-green-700 transition-all shadow-sm"
          onClick={onExport}
        >
          <ArrowRightOnRectangleIcon className="w-5 h-5 text-green-500" />
          Export Excel
        </button>
        <button
          className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-gray-800 font-semibold hover:bg-gradient-to-r hover:from-purple-100 hover:to-purple-50 hover:text-purple-700 transition-all shadow-sm"
          onClick={() => setShowComingSoon(true)}
        >
          <ArrowLeftOnRectangleIcon className="w-5 h-5 text-purple-500" />
          Import Excel
        </button>
        {isMaster && (
          <button
            className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-red-700 font-semibold hover:bg-gradient-to-r hover:from-red-100 hover:to-red-50 hover:text-red-800 transition-all shadow-sm border border-red-200"
            onClick={onReset}
          >
            <TrashIcon className="w-5 h-5 text-red-600" />
            Reset All Data
          </button>
        )}
      </nav>
      <div className="px-6 py-4 border-t border-gray-100 text-xs text-gray-400">
        <span className="font-semibold">&copy; {new Date().getFullYear()}</span>
      </div>
      {showComingSoon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 animate-fade-in" style={{ backdropFilter: 'blur(2px)' }}>
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-xs mx-auto flex flex-col items-center">
            <h3 className="text-lg font-bold mb-2 text-center">COMING SOON!</h3>
            <p className="text-gray-700 text-center mb-4">Abhi iss feature pe kaam chalu hai!</p>
            <button className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 w-full" onClick={() => setShowComingSoon(false)}>OK</button>
          </div>
        </div>
      )}
    </aside>
  );
} 