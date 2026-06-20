import React, { useState } from 'react';
import { ref, update } from 'firebase/database';
import { db } from './firebase';

export default function NamePromptModal({ open, onClose, userId }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }

    setLoading(true);
    try {
      await update(ref(db, `users/${userId}`), {
        name: name.trim(),
        updatedAt: new Date().toISOString()
      });
      onClose(name.trim());
    } catch (error) {
      setError(error.message || 'Failed to update name');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fade-in"
      style={{ backdropFilter: "blur(2px)" }}
    >
      <div className="relative w-full max-w-md mx-auto bg-white rounded-2xl p-6 shadow-2xl border border-gray-200 flex flex-col items-center">
        <h2 className="text-2xl font-bold mb-6 text-gray-900">
          What's your name?
        </h2>
        <p className="text-gray-600 text-center mb-6">
          Please enter your name to help others identify you when you make changes.
        </p>
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            className="w-full px-4 py-3 rounded-lg bg-white focus:bg-white outline-none text-gray-900 placeholder-gray-500 font-medium border border-gray-200 focus:border-blue-500 transition-all duration-200"
            autoFocus
          />
          {error && (
            <div className="text-red-600 text-sm animate-shake">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all duration-200 disabled:opacity-60"
          >
            {loading ? 'Saving...' : 'Save Name'}
          </button>
        </form>
      </div>
    </div>
  );
} 