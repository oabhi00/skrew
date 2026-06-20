"use client";
import React, { useState, useEffect } from "react";
import { db, auth } from "./firebase";
import { ref, get, update, remove } from "firebase/database";
import { deleteUser } from "firebase/auth";

export default function AccountControlModal({ open, onClose, currentUser }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeTab, setActiveTab] = useState("pending"); // "pending", "approved", or "rejected"

  useEffect(() => {
    if (open) {
      fetchUsers();
    }
  }, [open]);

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
      } else {
        setUsers([]);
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
        isRejected: false,
        isMaster: makeAdmin,
        status: "approved",
        approvedAt: new Date().toISOString(),
        approvedAs: makeAdmin ? "master" : "slave",
      });

      // Refresh users list
      await fetchUsers();

      setSuccess(
        `Successfully approved user${makeAdmin ? " as master" : " as slave"}`
      );
    } catch (err) {
      setError("Failed to approve user");
    }
  };

  const handleReject = async (userId) => {
    try {
      setError("");
      setSuccess("");

      const userRef = ref(db, `users/${userId}`);
      await update(userRef, {
        isApproved: false,
        isRejected: true,
        status: "rejected",
        rejectedAt: new Date().toISOString(),
      });

      // Refresh users list
      await fetchUsers();

      setSuccess("Successfully rejected user signup");
    } catch (err) {
      setError("Failed to reject user");
    }
  };

  const handlePrivilegeChange = async (userId, newIsMaster) => {
    try {
      setError("");
      setSuccess("");

      // If trying to revoke master access
      if (!newIsMaster) {
        // Count how many masters would remain
        const remainingMasters = users.filter(
          (u) => u.id !== userId && u.isMaster && u.isApproved
        ).length;

        if (remainingMasters === 0) {
          setError(
            "Cannot revoke last master's privileges. At least one master must remain."
          );
          return;
        }
      }

      const userRef = ref(db, `users/${userId}`);
      await update(userRef, {
        isMaster: newIsMaster,
        approvedAs: newIsMaster ? "master" : "slave",
        lastPrivilegeChange: new Date().toISOString(),
      });

      // Refresh users list
      await fetchUsers();

      setSuccess(
        `Successfully ${newIsMaster ? "granted" : "revoked"} master privileges`
      );
    } catch (err) {
      setError("Failed to update privileges");
    }
  };

  const handleReconsider = async (userId) => {
    try {
      setError("");
      setSuccess("");

      const userRef = ref(db, `users/${userId}`);
      await update(userRef, {
        isApproved: false,
        isRejected: false,
        status: "pending",
        reconsideredAt: new Date().toISOString(),
      });

      // Refresh users list
      await fetchUsers();

      setSuccess("User moved back to pending approvals");
    } catch (err) {
      setError("Failed to reconsider user");
    }
  };

  const [deleteConfirmModal, setDeleteConfirmModal] = useState({
    open: false,
    userId: null,
    userName: "",
  });

  const handleDelete = async (userId, userName) => {
    try {
      setError("");
      setSuccess("");

      // Build a multi-path update to remove user and all their consumption records
      const updates = {};
      // Remove the user profile
      updates[`users/${userId}`] = null;

      // Remove the user's consumption entries under every item
      const consumptionRootSnap = await get(ref(db, "consumption"));
      if (consumptionRootSnap.exists()) {
        const consumptionData = consumptionRootSnap.val();
        Object.entries(consumptionData).forEach(([itemId, itemConsumption]) => {
          if (itemConsumption && itemConsumption[userId]) {
            updates[`consumption/${itemId}/${userId}`] = null;
          }
        });
      }

      await update(ref(db), updates);

      // Refresh users list
      await fetchUsers();

      setSuccess(
        `User account "${userName}" deleted successfully from database`
      );
      setDeleteConfirmModal({ open: false, userId: null, userName: "" });
    } catch (err) {
      setError("Failed to delete user: " + err.message);
    }
  };

  if (!open) return null;

  const pendingUsers = users.filter(
    (user) => !user.isApproved && !user.isRejected
  );
  const approvedUsers = users.filter((user) => user.isApproved);
  const rejectedUsers = users.filter((user) => user.isRejected);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 transition-opacity duration-300 animate-fade-in overflow-y-auto py-4 px-4"
      style={{ backdropFilter: "blur(2px)" }}
    >
      <div className="relative w-full max-w-4xl bg-white dark:dark-card rounded-xl p-6 shadow-2xl dark:dark-shadow border border-gray-200 dark:dark-border m-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:dark-text">
              Account Control
            </h2>
            <div
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                currentUser?.isMaster
                  ? "bg-blue-100 text-blue-700 border border-blue-200"
                  : "bg-gray-100 text-gray-700 border border-gray-200"
              }`}
            >
              {currentUser?.isMaster ? "Master Account" : "Slave Account"}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg
              className="w-6 h-6"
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
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab("pending")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors relative ${
              activeTab === "pending"
                ? "bg-blue-100 text-blue-700"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            Pending Approvals
            {pendingUsers.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {pendingUsers.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("approved")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "approved"
                ? "bg-green-100 text-green-700"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            Approved Accounts
          </button>
          <button
            onClick={() => setActiveTab("rejected")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "rejected"
                ? "bg-red-100 text-red-700"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            Rejected Accounts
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
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading accounts...</p>
            </div>
          ) : activeTab === "pending" ? (
            pendingUsers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No pending approvals
              </div>
            ) : (
              <div className="space-y-4">
                {pendingUsers.map((user) => (
                  <div
                    key={user.id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 gap-4 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {user.name || user.email?.split("@")[0]}
                      </h3>
                      <p className="text-sm text-gray-500 break-all">
                        {user.email}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Signed up on {formatDate(user.createdAt)}
                      </p>
                      {user.reconsideredAt && (
                        <p className="text-xs text-blue-600 mt-1">
                          Reconsidered on {formatDate(user.reconsideredAt)}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => handleApproval(user.id, false)}
                        className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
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
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        Approve as Slave
                      </button>
                      <button
                        onClick={() => handleApproval(user.id, true)}
                        className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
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
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        Approve as Master
                      </button>
                      <button
                        onClick={() => handleReject(user.id)}
                        className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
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
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : activeTab === "approved" ? (
            approvedUsers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No approved accounts
              </div>
            ) : (
              <div className="space-y-4">
                {approvedUsers.map((user) => (
                  <div
                    key={user.id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 gap-4 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">
                          {user.name || user.email?.split("@")[0]}
                        </h3>
                        <span
                          className={`text-xs font-medium px-2 py-1 rounded ${
                            user.isMaster
                              ? "bg-blue-100 text-blue-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {user.isMaster ? "Master" : "Slave"}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 break-all">
                        {user.email}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Approved on {formatDate(user.approvedAt)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          handlePrivilegeChange(user.id, !user.isMaster)
                        }
                        className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${
                          user.isMaster
                            ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                            : "bg-blue-600 text-white hover:bg-blue-700"
                        }`}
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
                            d={
                              user.isMaster
                                ? "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                : "M13 10V3L4 14h7v7l9-11h-7z"
                            }
                          />
                        </svg>
                        {user.isMaster
                          ? "Demote to Slave"
                          : "Promote to Master"}
                      </button>
                      <button
                        onClick={() =>
                          setDeleteConfirmModal({
                            open: true,
                            userId: user.id,
                            userName: user.name || user.email?.split("@")[0],
                          })
                        }
                        className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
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
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : rejectedUsers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No rejected accounts
            </div>
          ) : (
            <div className="space-y-4">
              {rejectedUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 gap-4 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {user.name || user.email?.split("@")[0]}
                    </h3>
                    <p className="text-sm text-gray-500 break-all">
                      {user.email}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Rejected on {formatDate(user.rejectedAt)}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleReconsider(user.id)}
                      className="px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-lg hover:bg-yellow-700 transition-colors flex items-center gap-2"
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
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                      </svg>
                      Reconsider
                    </button>
                    <button
                      onClick={() =>
                        setDeleteConfirmModal({
                          open: true,
                          userId: user.id,
                          userName: user.name || user.email?.split("@")[0],
                        })
                      }
                      className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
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
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmModal.open && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 transition-opacity duration-300 animate-fade-in p-4"
          style={{ backdropFilter: "blur(2px)" }}
        >
          <div className="w-full max-w-md bg-white dark:dark-card rounded-xl p-6 shadow-2xl dark:dark-shadow border border-gray-200 dark:dark-border flex flex-col items-center transform transition-transform duration-300 scale-100 animate-modal-in">
            <div className="text-xl font-bold text-gray-900 dark:dark-text mb-4 text-center">
              Delete Account
            </div>
            <div className="text-gray-600 dark:dark-text text-center mb-6">
              Are you sure you want to permanently delete the account for{" "}
              <span className="font-semibold text-red-600">
                {deleteConfirmModal.userName}
              </span>
              ?
            </div>
            <div className="text-sm text-gray-500 text-center mb-6">
              This will:
              <ul className="text-left mt-2 space-y-1">
                <li>• Remove the user from the database</li>
                <li>• Delete all their consumption records</li>
                <li>• This action cannot be undone</li>
              </ul>
            </div>
            <div className="flex gap-3 w-full">
              <button
                onClick={() =>
                  setDeleteConfirmModal({
                    open: false,
                    userId: null,
                    userName: "",
                  })
                }
                className="flex-1 bg-gray-200 text-gray-800 font-semibold py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  handleDelete(
                    deleteConfirmModal.userId,
                    deleteConfirmModal.userName
                  )
                }
                className="flex-1 bg-red-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-red-700 transition-colors duration-200"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
