"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import ContactUsForm from "../components/ContactUsForm";

const getBasePath = () => {
  if (typeof window !== "undefined") {
    return window.location.pathname.startsWith("/skrew") ? "/skrew" : "";
  }
  return "";
};

export default function ContactPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("https://formspree.io/f/mldlgwzo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setSuccess(true);
        setFormData({ name: "", email: "", message: "" });
        setTimeout(() => {
          router.push(getBasePath() || "/");
        }, 3000);
      } else {
        throw new Error("Failed to send message");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
      console.error("Error submitting form:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
      <div className="absolute top-0 left-0 right-0 p-6">
        <button
          onClick={() => router.push(getBasePath() || "/")}
          className="text-gray-600 hover:text-gray-900 flex items-center gap-2 transition-colors cursor-pointer"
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
      <div className="max-w-2xl w-full">
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-10 shadow-2xl flex flex-col items-stretch">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3 text-left">
            Get in Touch
          </h1>
          <p className="text-gray-600 text-lg mb-8 text-left">
            Want to revolutionize your inventory management? Let's talk about
            how we can help.
          </p>
          <ContactUsForm
            onSubmit={handleSubmit}
            loading={loading}
            success={success}
            error={error}
            formData={formData}
            onChange={handleChange}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
