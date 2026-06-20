"use client";
import React, { useState, useEffect } from 'react';
import { db } from "./firebase";
import { ref, get, update } from "firebase/database";

export default function PrivilegeSettingsModal({ open, onClose }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const usersRef = ref(db, "users");
      const snapshot = await get(usersRef);
      if (snapshot.exists()) {
        const usersData = snapshot.val();
        const usersArray = Object.entries(usersData).map(([id, user]) => ({
          id,
          ...user,
        }));
        setUsers(usersArray);
      }
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch users");
      setLoading(false);
    }
  };

  const handlePrivilegeChange = async (userId, newIsMaster) => {
    try {
      setError("");
      setSuccess("");

      // If trying to revoke master access
      if (!newIsMaster) {
        // Count how many masters would remain
        const remainingMasters = users.filter(u => 
          u.id !== userId && u.isMaster
        ).length;

        if (remainingMasters === 0) {
          setError("Cannot revoke last master's privileges. At least one master must remain.");
          return;
        }
      }
      
      const userRef = ref(db, `users/${userId}`);
      await update(userRef, { isMaster: newIsMaster });
      
      // Update local state
      setUsers(users.map(user => 
        user.id === userId ? { ...user, isMaster: newIsMaster } : user
      ));
      
      setSuccess(`Successfully ${newIsMaster ? 'granted' : 'revoked'} master privileges`);
      
      // Refresh users list
      fetchUsers();
    } catch (err) {
      setError("Failed to update privileges");
    }
  };

  // Get count of master users
  const masterCount = users.filter(user => user.isMaster).length;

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
                Privilege Settings
              </h2>
              <p className="text-xs md:text-sm text-gray-500 mt-1">
                Master users: {masterCount} {masterCount === 1 && '(minimum required)'}
              </p>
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
            <div className="space-y-3">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-col md:flex-row md:items-center justify-between p-3 md:p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 gap-3"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:dark-text">
                      {user.name || user.email?.split('@')[0]}
                    </h3>
                    <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 break-all">
                      {user.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 md:gap-3">
                    <span className={`text-xs md:text-sm font-medium ${user.isMaster ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                      {user.isMaster ? 'Master' : 'Slave'}
                    </span>
                    <button
                      onClick={() => handlePrivilegeChange(user.id, !user.isMaster)}
                      disabled={user.isMaster && masterCount === 1}
                      className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-colors duration-200 ${
                        user.isMaster
                          ? masterCount === 1
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      {user.isMaster 
                        ? masterCount === 1 
                          ? 'Cannot Revoke Last Master'
                          : 'Revoke Master' 
                        : 'Grant Master'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 