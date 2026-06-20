"use client";
import React, { useState, useEffect } from "react";
import Lottie from "lottie-react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { ref, set, get } from "firebase/database";
import { auth, db } from "./firebase";
import { useRouter } from "next/navigation";
import LoadingTransition from "./LoadingTransition";
import Footer from "./components/Footer";

const getBasePath = () => {
  if (typeof window !== "undefined") {
    return window.location.pathname.startsWith("/skrew") ? "/skrew" : "";
  }
  return "";
};

// Animation styles
const fadeInUp = {
  initial: { opacity: 0, transform: "translateY(20px)" },
  animate: { opacity: 1, transform: "translateY(0px)" },
  transition: { duration: 0.5 },
};

export default function LoginForm({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [success, setSuccess] = useState("");
  const [mounted, setMounted] = useState(false);
  const [showLoadingTransition, setShowLoadingTransition] = useState(false);
  const [showPendingApproval, setShowPendingApproval] = useState(false);
  const [showExistingUserError, setShowExistingUserError] = useState(false);
  const [showRejectionScreen, setShowRejectionScreen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    setShowExistingUserError(false);

    // Validate email and password
    if (!email.trim()) {
      setError("Please enter your email address");
      setLoading(false);
      return;
    }

    if (!password.trim()) {
      setError("Please enter your password");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      setLoading(false);
      return;
    }

    try {
      if (isSignup) {
        if (!name.trim()) {
          setError("Please enter your name");
          setLoading(false);
          return;
        }

        // Check if user already exists in Firebase Auth
        try {
          const userCredential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
          );

          // Add user to Realtime DB as unapproved user
          await set(ref(db, `users/${userCredential.user.uid}`), {
            email,
            name: name.trim(),
            isMaster: false,
            isApproved: false,
            isRejected: false,
            createdAt: new Date().toISOString(),
            status: "pending", // Add status field for better tracking
          });

          // Immediately sign out to prevent access before approval
          await signOut(auth);

          // Show pending approval message
          setSuccess("Signup successful! Please wait for admin approval.");
          setShowPendingApproval(true);
          setIsSignup(false);
          setEmail("");
          setPassword("");
          setName("");
        } catch (error) {
          if (error.code === "auth/email-already-in-use") {
            setError(
              "This email is already registered. Please try logging in instead."
            );
          } else {
            setError(error.message || "Failed to sign up. Please try again.");
          }
        }
      } else {
        // Login flow
        try {
          const userCredential = await signInWithEmailAndPassword(
            auth,
            email,
            password
          );

          // Fetch user data from DB
          const userRef = ref(db, `users/${userCredential.user.uid}`);
          const snap = await get(userRef);

          if (!snap.exists()) {
            setError("Account not found. Please sign up first.");
            setLoading(false);
            return;
          }

          const userData = snap.val();

          // Check approval status
          if (userData.isRejected) {
            setShowRejectionScreen(true);
            setLoading(false);
            // Sign out the user since they're rejected
            await signOut(auth);
            return;
          }

          if (!userData.isApproved) {
            setError("Sorry, Master ji ne access nahi diya abhi tak :'(");
            setLoading(false);
            // Sign out the user since they're not approved yet
            await signOut(auth);
            return;
          }

          // If approved, proceed with login
          setShowLoadingTransition(true);
          setTimeout(() => {
            if (onLoginSuccess) {
              onLoginSuccess(userCredential.user, userData.isMaster);
            }
            router.push(getBasePath() + "/dashboard");
          }, 9000);
        } catch (error) {
          if (error.code === "auth/user-not-found") {
            setError("No account found with this email. Please sign up first.");
          } else if (
            error.code === "auth/wrong-password" ||
            error.code === "auth/invalid-credential"
          ) {
            setError("Invalid email or password. Please try again.");
          } else {
            setError(error.message || "Login failed. Please try again.");
          }
        }
      }
    } catch (err) {
      console.error("Authentication error:", err);
      setError(err.message || "An error occurred. Please try again.");
    } finally {
      if (!showLoadingTransition) {
        setLoading(false);
      }
    }
  };

  const handleCloseError = () => setError("");

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setError("");
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    setError("");
  };

  const handleNameChange = (e) => {
    setName(e.target.value);
    setError("");
  };

  if (showExistingUserError) {
    return (
      <div className="flex flex-col min-h-screen">
        <div className="flex-1 flex flex-col items-center justify-center bg-white relative overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute w-full h-full overflow-hidden">
            {/* Primary blobs */}
            <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-500/20 rounded-full filter blur-3xl animate-blob"></div>
            <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-500/20 rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-pink-500/20 rounded-full filter blur-3xl animate-blob animation-delay-4000"></div>

            {/* Secondary blobs for more dynamic effect */}
            <div className="absolute top-[40%] left-[60%] w-[500px] h-[500px] bg-green-500/15 rounded-full filter blur-3xl animate-blob animation-delay-3000"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-yellow-500/15 rounded-full filter blur-3xl animate-blob animation-delay-5000"></div>
          </div>

          {/* SKrew Logo */}
          <div className="mb-8 relative z-10">
            <img
              src="/skrew.png"
              alt="SKrew Logo"
              className="h-24 w-auto mx-auto"
            />
          </div>

          <form
            onSubmit={handleSubmit}
            className={`bg-white/90 backdrop-blur-md shadow-xl rounded-xl p-8 w-full max-w-sm flex flex-col gap-6 border border-gray-200 relative z-10 transition-all duration-500 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <h2
              className={`text-4xl font-bold text-gray-900 text-center mb-6 transition-all duration-300 font-playfair ${
                mounted ? "opacity-100 scale-100" : "opacity-0 scale-95"
              }`}
            >
              Enter your Credentials
            </h2>

            {isSignup && (
              <input
                type="text"
                placeholder="Your Name"
                className="px-4 py-3 rounded-lg bg-white focus:bg-white outline-none text-gray-900 placeholder-gray-500 font-medium transform transition-all duration-200 hover:scale-[1.02] focus:scale-[1.02] border border-gray-200"
                value={name}
                onChange={handleNameChange}
                required={isSignup}
              />
            )}

            <input
              type="email"
              placeholder="Email"
              className="px-4 py-3 rounded-lg bg-white focus:bg-white outline-none text-gray-900 placeholder-gray-500 font-medium transform transition-all duration-200 hover:scale-[1.02] focus:scale-[1.02] border border-gray-200"
              value={email}
              onChange={handleEmailChange}
              required
            />
            <input
              type="password"
              placeholder="Password"
              className="px-4 py-3 rounded-lg bg-white focus:bg-white outline-none text-gray-900 placeholder-gray-500 font-medium transform transition-all duration-200 hover:scale-[1.02] focus:scale-[1.02] border border-gray-200"
              value={password}
              onChange={handlePasswordChange}
              required
            />

            {error && (
              <div className="relative flex items-center justify-between bg-red-600/90 backdrop-blur-sm text-white px-4 py-3 rounded-lg shadow mb-2 animate-shake">
                <span className="font-semibold">{error}</span>
                <button
                  type="button"
                  onClick={handleCloseError}
                  className="ml-4 text-white hover:text-gray-200 text-xl font-bold focus:outline-none transition-transform hover:scale-110"
                  aria-label="Close error"
                >
                  &times;
                </button>
              </div>
            )}

            {success && (
              <div className="text-green-600 text-sm text-center animate-fade-in">
                {success}
              </div>
            )}

            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all duration-200 disabled:opacity-60 hover:scale-[1.02] active:scale-95 relative overflow-hidden group"
              disabled={loading}
            >
              <span className="relative z-10">
                {loading
                  ? isSignup
                    ? "Signing up..."
                    : "Logging in..."
                  : isSignup
                  ? "Sign Up"
                  : "Login"}
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-blue-600 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-300"></div>
            </button>

            <div className="text-center mt-2">
              <button
                type="button"
                className="text-blue-600 hover:text-blue-700 text-sm transition-all duration-200 hover:scale-105"
                onClick={() => {
                  setIsSignup((v) => !v);
                  setError("");
                  setSuccess("");
                  setName("");
                }}
              >
                {isSignup
                  ? "Already have an account? Login"
                  : "Don't have an account? Sign up"}
              </button>
            </div>
          </form>
        </div>
        <Footer />
      </div>
    );
  }

  if (showPendingApproval) {
    return (
      <div className="flex flex-col min-h-screen">
        <div className="flex-1 flex flex-col items-center justify-center bg-white relative overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute w-full h-full overflow-hidden">
            {/* Primary blobs */}
            <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-500/20 rounded-full filter blur-3xl animate-blob"></div>
            <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-500/20 rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-pink-500/20 rounded-full filter blur-3xl animate-blob animation-delay-4000"></div>

            {/* Secondary blobs for more dynamic effect */}
            <div className="absolute top-[40%] left-[60%] w-[500px] h-[500px] bg-green-500/15 rounded-full filter blur-3xl animate-blob animation-delay-3000"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-yellow-500/15 rounded-full filter blur-3xl animate-blob animation-delay-5000"></div>
          </div>

          {/* SKrew Logo */}
          <div className="mb-8 relative z-10">
            <img
              src="/skrew.png"
              alt="SKrew Logo"
              className="h-24 w-auto mx-auto"
            />
          </div>

          <div
            className={`bg-white/90 backdrop-blur-md shadow-xl rounded-xl p-8 w-full max-w-sm flex flex-col gap-6 border border-gray-200 relative z-10 transition-all duration-500 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">
              Account Pending Approval
            </h2>
            <div className="text-center">
              <div className="animate-pulse mb-6">
                <div className="w-16 h-16 bg-yellow-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
              <p className="text-gray-600 mb-6">
                Hold on! Let the master approve your account. Please check back
                later by logging in.
              </p>
            </div>
            <button
              onClick={() => {
                setShowPendingApproval(false);
                setEmail("");
                setPassword("");
                setIsSignup(false);
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all duration-200"
            >
              Back to Login
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (showRejectionScreen) {
    return (
      <div className="flex flex-col min-h-screen">
        <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-red-500 via-purple-500 to-blue-500 relative overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute w-full h-full overflow-hidden">
            {/* Primary blobs */}
            <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-red-500/20 rounded-full filter blur-3xl animate-blob"></div>
            <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-500/20 rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-500/20 rounded-full filter blur-3xl animate-blob animation-delay-4000"></div>

            {/* Secondary blobs for more dynamic effect */}
            <div className="absolute top-[40%] left-[60%] w-[500px] h-[500px] bg-green-500/15 rounded-full filter blur-3xl animate-blob animation-delay-3000"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-yellow-500/15 rounded-full filter blur-3xl animate-blob animation-delay-5000"></div>
          </div>

          {/* SKrew Logo */}
          <div className="mb-8 relative z-10">
            <img
              src="/skrew.png"
              alt="SKrew Logo"
              className="h-24 w-auto mx-auto"
            />
          </div>

          <form
            onSubmit={handleSubmit}
            className={`bg-white/90 backdrop-blur-md shadow-xl rounded-xl p-8 w-full max-w-sm flex flex-col gap-6 border border-gray-200 relative z-10 transition-all duration-500 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <h2
              className={`text-4xl font-bold text-gray-900 text-center mb-6 transition-all duration-300 font-playfair ${
                mounted ? "opacity-100 scale-100" : "opacity-0 scale-95"
              }`}
            >
              SORRY!
            </h2>
            <p className="text-2xl text-gray-900 font-bold animate-fade-in-delay">
              Master Ji ne access nahi diya :'(
            </p>
            <button
              onClick={() => {
                setShowRejectionScreen(false);
                setEmail("");
                setPassword("");
              }}
              className="w-full bg-white/20 hover:bg-white/30 text-white font-bold py-3 rounded-lg transition-all duration-200 backdrop-blur-sm border border-white/40 animate-fade-in-delay-2"
            >
              Try Again with Different Email
            </button>
          </form>
        </div>
        <Footer />
      </div>
    );
  }

  if (showLoadingTransition) {
    return (
      <LoadingTransition onComplete={() => setShowLoadingTransition(false)} />
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 flex flex-col items-center justify-center bg-white relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute w-full h-full overflow-hidden">
          {/* Primary blobs */}
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-500/20 rounded-full filter blur-3xl animate-blob"></div>
          <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-500/20 rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-pink-500/20 rounded-full filter blur-3xl animate-blob animation-delay-4000"></div>

          {/* Secondary blobs for more dynamic effect */}
          <div className="absolute top-[40%] left-[60%] w-[500px] h-[500px] bg-green-500/15 rounded-full filter blur-3xl animate-blob animation-delay-3000"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-yellow-500/15 rounded-full filter blur-3xl animate-blob animation-delay-5000"></div>
        </div>

        {/* Back to Landing Page Button */}
        <div className="absolute top-4 left-4 z-20">
          <button
            onClick={() => router.push(getBasePath() || "/")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
            Back to Home
          </button>
        </div>

        {/* SKrew Logo */}
        <div className="mb-8 relative z-10">
          <img
            src="/skrew.png"
            alt="SKrew Logo"
            className="h-24 w-auto mx-auto"
          />
        </div>

        <form
          onSubmit={handleSubmit}
          className={`bg-white/90 backdrop-blur-md shadow-xl rounded-xl p-8 w-full max-w-sm flex flex-col gap-6 border border-gray-200 relative z-10 transition-all duration-500 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          autoComplete={isSignup ? "off" : "on"}
          method="post"
          name={isSignup ? "signupForm" : "loginForm"}
        >
          <h2
            className={`text-4xl font-bold text-gray-900 text-center mb-6 transition-all duration-300 font-playfair ${
              mounted ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
          >
            {isSignup ? "Create Account" : "Welcome Back"}
          </h2>

          {isSignup && (
            <div className="relative">
              <input
                type="text"
                id="name"
                name="name"
                placeholder="Your Name"
                className="px-4 py-3 rounded-lg bg-white focus:bg-white outline-none text-gray-900 placeholder-gray-500 font-medium transform transition-all duration-200 hover:scale-[1.02] focus:scale-[1.02] border border-gray-200 w-full"
                value={name}
                onChange={handleNameChange}
                required={isSignup}
                autoComplete="name"
              />
              <label htmlFor="name" className="sr-only">
                Name
              </label>
            </div>
          )}

          <div className="relative">
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Email"
              className="px-4 py-3 rounded-lg bg-white focus:bg-white outline-none text-gray-900 placeholder-gray-500 font-medium transform transition-all duration-200 hover:scale-[1.02] focus:scale-[1.02] border border-gray-200 w-full"
              value={email}
              onChange={handleEmailChange}
              required
              autoComplete={isSignup ? "email" : "username"}
            />
            <label htmlFor="email" className="sr-only">
              Email
            </label>
          </div>

          <div className="relative">
            <input
              type="password"
              id="current-password"
              name="current-password"
              placeholder="Password"
              className="px-4 py-3 rounded-lg bg-white focus:bg-white outline-none text-gray-900 placeholder-gray-500 font-medium transform transition-all duration-200 hover:scale-[1.02] focus:scale-[1.02] border border-gray-200 w-full"
              value={password}
              onChange={handlePasswordChange}
              required
              autoComplete={isSignup ? "new-password" : "current-password"}
              minLength="6"
            />
            <label htmlFor="current-password" className="sr-only">
              Password
            </label>
          </div>

          {error && (
            <div className="relative flex items-center justify-between bg-red-600/90 backdrop-blur-sm text-white px-4 py-3 rounded-lg shadow mb-2 animate-shake">
              <span className="font-semibold">{error}</span>
              <button
                type="button"
                onClick={handleCloseError}
                className="ml-4 text-white hover:text-gray-200 text-xl font-bold focus:outline-none transition-transform hover:scale-110"
                aria-label="Close error"
              >
                &times;
              </button>
            </div>
          )}

          {success && (
            <div className="text-green-600 text-sm text-center animate-fade-in">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all duration-200 disabled:opacity-60 hover:scale-[1.02] active:scale-95 relative overflow-hidden group"
            disabled={loading}
          >
            <span className="relative z-10">
              {loading
                ? isSignup
                  ? "Signing up..."
                  : "Logging in..."
                : isSignup
                ? "Sign Up"
                : "Login"}
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-blue-600 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-300"></div>
          </button>

          <div className="text-center mt-2">
            <button
              type="button"
              className="text-blue-600 hover:text-blue-700 text-sm transition-all duration-200 hover:scale-105"
              onClick={() => {
                setIsSignup((v) => !v);
                setError("");
                setSuccess("");
                setName("");
              }}
            >
              {isSignup
                ? "Already have an account? Login"
                : "Don't have an account? Sign up"}
            </button>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}
