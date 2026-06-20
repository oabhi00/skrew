"use client";
import React, { useState, useEffect } from 'react';
import { db } from "./firebase";
import { ref, get, update } from "firebase/database";

export default function UserApprovalModal({ open, onClose }) {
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
        const usersArray = Object.entries(usersData)
          .map(([id, user]) => ({
            id,
            ...user,
          }))
          .filter(user => !user.isApproved); // Only show unapproved users
        setUsers(usersArray);
      }
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch users");
      setLoading(false);
    }
  };

  const handleApproval = async (userId, makeAdmin = false) => {
    try {
      setError("");
      setSuccess("");
      
      const userRef = ref(db, `users/${userId}`);
      await update(userRef, { 
        isApproved: true,
        isMaster: makeAdmin,
        approvedAt: new Date().toISOString()
      });
      
      // Update local state
      setUsers(users.filter(user => user.id !== userId));
      
      setSuccess(`Successfully approved user${makeAdmin ? ' as admin' : ''}`);
    } catch (err) {
      setError("Failed to approve user");
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 transition-opacity duration-300 animate-fade-in"
      style={{ backdropFilter: "blur(2px)" }}
    >
      <div className="w-full max-w-2xl bg-white dark:dark-card rounded-xl p-6 shadow-2xl dark:dark-shadow border border-gray-200 dark:dark-border m-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:dark-text">
            Pending Approvals
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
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

        <div className="overflow-y-auto max-h-[60vh]">
          {loading ? (
            <div className="text-center py-8 text-gray-500">
              Loading pending approvals...
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No pending approvals
            </div>
          ) : (
            <div className="space-y-4">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 gap-4"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {user.name || user.email?.split('@')[0]}
                    </h3>
                    <p className="text-sm text-gray-500 break-all">
                      {user.email}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Signed up {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApproval(user.id, false)}
                      className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Approve as Slave
                    </button>
                    <button
                      onClick={() => handleApproval(user.id, true)}
                      className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Approve as Master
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