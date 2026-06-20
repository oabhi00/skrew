"use client";
import React, { useState, useEffect, useCallback } from "react";
import Lottie from "lottie-react";
import { useRouter } from "next/navigation";
import Footer from "./components/Footer";
import { TypeAnimation } from "react-type-animation";
import StatsSection from "./components/StatsSection";
import TestimonialsSection from "./components/TestimonialsSection";
import { auth } from "./firebase";

const getBasePath = () => {
  if (typeof window !== "undefined") {
    return window.location.pathname.startsWith("/skrew") ? "/skrew" : "";
  }
  return "";
};

export default function SkrewLandingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [rubikAnimation, setRubikAnimation] = useState(null);
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });
  const [currentLogo, setCurrentLogo] = useState("hughjass");

  // Enhanced mouse movement handler
  const handleMouseMove = useCallback((e) => {
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;

    setMousePosition({
      x: x,
      y: y + (window.scrollY / document.documentElement.scrollHeight) * 100,
    });
  }, []);

  useEffect(() => {
    // Add mouse move listener
    window.addEventListener("mousemove", handleMouseMove);

    // Load the Rubik's cube animation
    fetch("/rubikslottie.json")
      .then((response) => response.json())
      .then((data) => {
        setRubikAnimation(data);
        setTimeout(() => setLoading(false), 2000);
      })
      .catch((error) => {
        console.error("Error loading animation:", error);
        setLoading(false);
      });

    // Logo switching interval
    const logoInterval = setInterval(() => {
      setCurrentLogo((prev) => (prev === "hughjass" ? "skrew" : "hughjass"));
    }, 5000);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      clearInterval(logoInterval);
    };
  }, [handleMouseMove]);

  const features = [
    {
      title: "Real-time Tracking",
      description:
        "Monitor your inventory in real-time with instant updates and notifications",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-10"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
      ),
    },
    {
      title: "Barcode Scanning",
      description:
        "Quickly scan and manage items with built-in barcode scanning functionality",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-10"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
          />
        </svg>
      ),
    },
    {
      title: "Analytics & Reports",
      description:
        "Generate detailed reports and analyze usage trends with powerful analytics tools",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-10"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
    },
    {
      title: "User Management",
      description:
        "Control access levels and manage user permissions with ease",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-10"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
      ),
    },
    {
      title: "Folder Organization",
      description:
        "Keep your inventory organized with customizable folder structures",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-10"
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
      ),
    },
    {
      title: "Activity Logging",
      description:
        "Track all inventory changes with detailed activity logs and history",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-10"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
    },
  ];

  const stats = [
    { label: "Items Tracked", value: "12,500+" },
    { label: "Teams Using Skrew", value: "150+" },
    { label: "Inventory Actions Logged", value: "85,000+" },
    { label: "Hours Saved", value: "10,000+" },
  ];

  const testimonials = [
    {
      name: "Aarav Patel",
      title: "Warehouse Manager",
      image: "https://randomuser.me/api/portraits/men/32.jpg",
      text: "Skrew has completely transformed how we track and manage our inventory. Real-time updates and barcode scanning make my team's job so much easier!",
    },
    {
      name: "Priya Sharma",
      title: "Operations Lead",
      image: "https://randomuser.me/api/portraits/women/35.jpg",
      text: "We used to struggle with missing items and manual logs. With Skrew, everything is organized, searchable, and accessible from anywhere.",
    },
    {
      name: "Rohan Mehta",
      title: "Startup Founder",
      image: "https://randomuser.me/api/portraits/men/34.jpg",
      text: "The analytics and reports in Skrew help us make smarter purchasing decisions. It's a must-have for any growing business!",
    },
    {
      name: "Sneha Kapoor",
      title: "Lab Supervisor",
      image: "https://randomuser.me/api/portraits/women/36.jpg",
      text: "Skrew's folder organization and user management features are a game changer. Our lab inventory is finally under control.",
    },
    {
      name: "Vikram Singh",
      title: "IT Admin",
      image: "https://randomuser.me/api/portraits/men/36.jpg",
      text: "Setup was a breeze and the interface is super intuitive. Our team adopted Skrew in no time and loves the activity logs!",
    },
    {
      name: "Meera Joshi",
      title: "Procurement Specialist",
      image: "https://randomuser.me/api/portraits/women/37.jpg",
      text: "Skrew saves us hours every week. The barcode scanning and real-time tracking are simply brilliant for keeping stock levels accurate.",
    },
  ];

  const handleContactClick = (e) => {
    e.preventDefault();
    router.push(getBasePath() + "/contact");
  };

  const handleGetStarted = () => {
    if (auth.currentUser) {
      router.push(getBasePath() + "/dashboard");
    } else {
      router.push(getBasePath() + "/dashboard");
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex flex-col items-center justify-center">
        <div className="w-full flex justify-center pt-12">
          <img src="/skrew.png" alt="Skrew Logo" className="w-48 h-auto" />
        </div>
        <div className="relative w-64 h-64 mb-8 flex items-center justify-center">
          {rubikAnimation && (
            <Lottie
              animationData={rubikAnimation}
              loop={true}
              className="w-full h-full"
            />
          )}
        </div>
        <div className="text-gray-800 text-xl font-light animate-pulse">
          Loading amazing things...
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Fixed background gradient */}
      <div
        className="fixed inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 transition-all duration-300 ease-out"
        style={{
          backgroundPosition: `${mousePosition.x}% ${mousePosition.y}%`,
          backgroundSize: "200% 200%",
        }}
      />

      {/* Animated gradient orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{
            transform: `translate(${(mousePosition.x - 50) / 10}px, ${
              (mousePosition.y - 50) / 10
            }px)`,
          }}
        >
          <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] rounded-full bg-gradient-to-r from-blue-200/30 to-purple-200/30 blur-3xl animate-blob"></div>
          <div className="absolute top-[30%] right-[-20%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-r from-purple-200/30 to-pink-200/30 blur-3xl animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-[-10%] left-[20%] w-[55vw] h-[55vw] rounded-full bg-gradient-to-r from-pink-200/30 to-blue-200/30 blur-3xl animate-blob animation-delay-4000"></div>
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10">
        {/* Logo Carousel */}
        <div className="pt-8 sm:pt-12">
          <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-center">
              <div className="relative w-[32rem] sm:w-[40rem] h-40 sm:h-48">
                <img
                  src="/HUGH JASS.svg"
                  alt="HughJass Logo"
                  className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full object-contain transition-all duration-700 ease-in-out ${
                    currentLogo === "hughjass"
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-95"
                  }`}
                  style={{ filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.15))' }}
                />
                <img
                  src="/skrew.png"
                  alt="Skrew Logo"
                  className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full object-contain transition-all duration-700 ease-in-out ${
                    currentLogo === "skrew"
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-95"
                  }`}
                  style={{ filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.15))' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Hero Section with parallax effect */}
        <div className="pt-12 sm:pt-16 pb-20 px-4">
          <div
            className="max-w-7xl mx-auto text-center transform transition-transform duration-300"
            style={{
              transform: `translate(${(mousePosition.x - 50) / 20}px, ${
                (mousePosition.y - 50) / 20
              }px)`,
            }}
          >
            <h1 className="text-5xl sm:text-6xl md:text-8xl font-bold mb-8 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 leading-tight">
              <TypeAnimation
                sequence={[
                  "Welcome to Skrew",
                  2000,
                  "Manage Inventory",
                  2000,
                  "Track Assets",
                  2000,
                  "Analyze Data",
                  2000,
                ]}
                wrapper="span"
                speed={50}
                repeat={Infinity}
                className="font-extrabold"
              />
            </h1>
            <p className="text-xl sm:text-2xl md:text-3xl text-gray-600 max-w-3xl mx-auto mb-12 leading-relaxed">
              Your ultimate inventory management solution for seamless
              organization and efficient tracking
            </p>
            <button
              onClick={handleGetStarted}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 
                text-white text-lg sm:text-xl px-8 sm:px-10 py-4 sm:py-5 rounded-xl font-medium 
                transition-all duration-200 transform hover:scale-105 active:scale-95 
                shadow-xl hover:shadow-blue-500/25 cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>

        {/* Features Section with glass morphism */}
        <div className="py-20 px-4 bg-transparent backdrop-blur-lg">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-16 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 pb-1">
              Powerful Features for Modern Inventory Management
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-4">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="group bg-white/5 backdrop-blur-lg rounded-2xl p-8 border border-white/10 shadow-xl 
                    hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1
                    hover:bg-white/10"
                >
                  <div className="text-blue-500 mb-6 transform transition-all duration-200 group-hover:scale-110 group-hover:text-blue-400">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Testimonials Section */}
        <TestimonialsSection testimonials={testimonials} />

        {/* Stats Section (moved below testimonials) */}
        <StatsSection stats={stats} />

        {/* Contact CTA Section with dynamic gradient */}
        <div className="relative z-20 py-20 px-4 bg-gradient-to-r from-blue-600 to-purple-600 overflow-hidden">
          <div
            className="absolute inset-0 bg-gradient-to-r from-blue-500/30 to-purple-500/30 transition-transform duration-300"
            style={{
              transform: `translate(${(mousePosition.x - 50) / 5}px, ${
                (mousePosition.y - 50) / 5
              }px)`,
            }}
          />
          <div className="max-w-4xl mx-auto text-center relative">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-8">
              Want to Skrew Your Inventory?
            </h2>
            <p className="text-xl sm:text-2xl text-blue-100 mb-12">
              Let's talk about how we can revolutionize your inventory
              management system.
            </p>
            <a
              href="/contact"
              onClick={handleContactClick}
              className="inline-block bg-white text-blue-600 hover:text-blue-700 text-lg sm:text-xl px-10 py-5 rounded-xl font-medium 
                transition-all duration-200 transform hover:scale-105 active:scale-95 
                shadow-xl hover:shadow-white/25 cursor-pointer select-none"
            >
              Contact Us
            </a>
          </div>
        </div>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}
