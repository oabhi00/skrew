"use client";
import React, { useState, useEffect } from 'react';

const inspiringQuotes = [
  {
    quote: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    author: "Winston Churchill"
  },
  {
    quote: "The only way to do great work is to love what you do.",
    author: "Steve Jobs"
  },
  {
    quote: "Innovation distinguishes between a leader and a follower.",
    author: "Steve Jobs"
  },
  {
    quote: "The future belongs to those who believe in the beauty of their dreams.",
    author: "Eleanor Roosevelt"
  },
  {
    quote: "The best way to predict the future is to create it.",
    author: "Peter Drucker"
  }
];

export default function LoadingTransition({ onComplete }) {
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);
  const [fadeIn, setFadeIn] = useState(true);

  useEffect(() => {
    // Change quote every 3 seconds
    const quoteInterval = setInterval(() => {
      setFadeIn(false);
      setTimeout(() => {
        setCurrentQuoteIndex((prev) => (prev + 1) % inspiringQuotes.length);
        setFadeIn(true);
      }, 500); // Wait for fade out before changing quote
    }, 3000);

    // Complete transition after 9 seconds (3 quotes)
    const completionTimer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 9000);

    return () => {
      clearInterval(quoteInterval);
      clearTimeout(completionTimer);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-50 to-purple-50 flex flex-col items-center justify-center z-50 overflow-hidden">
      {/* Enhanced animated background elements */}
      <div className="absolute w-full h-full overflow-hidden">
        <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-blue-500/5 rounded-full filter blur-[100px] animate-blob"></div>
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-purple-500/5 rounded-full filter blur-[100px] animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-pink-500/5 rounded-full filter blur-[100px] animate-blob animation-delay-4000"></div>
        <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-indigo-500/5 rounded-full filter blur-[100px] animate-blob animation-delay-3000"></div>
      </div>

      {/* Logo with pulsing effect */}
      <div className="relative mb-16 transform hover:scale-105 transition-transform duration-500">
        <div className="absolute inset-0 bg-white/20 rounded-full filter blur-xl animate-pulse"></div>
        <img
          src="/skrew.png"
          alt="SKrew Logo"
          className="w-64 h-64 object-contain relative z-10 drop-shadow-2xl"
          style={{
            animation: "float 6s ease-in-out infinite"
          }}
        />
      </div>

      {/* Quote Container with enhanced styling */}
      <div className="max-w-3xl px-8 relative">
        <div className="absolute -left-8 top-0 text-[120px] leading-none text-gray-300/30 font-serif">"</div>
        <div
          className={`transition-all duration-500 text-center ${
            fadeIn ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-4'
          }`}
        >
          <p className="text-3xl font-playfair text-gray-800 mb-6 leading-relaxed px-12">
            {inspiringQuotes[currentQuoteIndex].quote}
          </p>
          <p className="text-xl text-gray-600 font-medium italic">
            — {inspiringQuotes[currentQuoteIndex].author}
          </p>
        </div>
        <div className="absolute -right-8 bottom-0 text-[120px] leading-none text-gray-300/30 font-serif rotate-180">"</div>
      </div>

      {/* Elegant loading indicator */}
      <div className="absolute bottom-16 flex space-x-4 items-center">
        <div className="w-2 h-2 bg-blue-600/60 rounded-full animate-pulse"></div>
        <div className="w-2 h-2 bg-purple-600/60 rounded-full animate-pulse [animation-delay:0.2s]"></div>
        <div className="w-2 h-2 bg-pink-600/60 rounded-full animate-pulse [animation-delay:0.4s]"></div>
      </div>
    </div>
  );
} 