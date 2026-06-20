"use client";
import React, { useEffect, useState } from "react";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase";
import { ref, get } from "firebase/database";
import { useRouter } from "next/navigation";
import Footer from "../components/Footer";

const getBasePath = () => {
  if (typeof window !== "undefined") {
    return window.location.pathname.startsWith("/skrew") ? "/skrew" : "";
  }
  return "";
};

export default function WelcomePage() {
  const router = useRouter();
  const [isMaster, setIsMaster] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to get isMaster from sessionStorage (set on login)
    const val = window.sessionStorage.getItem("isMaster");
    if (val === "true") setIsMaster(true);
    else if (val === "false") setIsMaster(false);
    else setIsMaster(null);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await signOut(auth);
    window.sessionStorage.removeItem("isMaster");
    router.push(getBasePath() || "/");
  };

  if (loading || isMaster === null) {
    return (
      <div className="flex flex-col min-h-screen">
        <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
          <div className="text-white text-2xl">Loading...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col min-h-screen">
        <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
          <div className="text-white text-2xl">Not logged in.</div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
        <h1 className="text-6xl font-extrabold text-white drop-shadow-lg mb-8">
          Welcome, {user.displayName || user.email || "User"}
        </h1>
        <button
          onClick={handleSignOut}
          className="px-6 py-3 bg-white/20 text-white font-bold rounded-lg shadow hover:bg-white/30 transition-colors duration-200"
        >
          Sign Out
        </button>
      </div>
      <Footer />
    </div>
  );
}
