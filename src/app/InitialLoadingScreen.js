"use client";
import React, { useState, useEffect } from 'react';
import Lottie from 'lottie-react';
import rubiksCubeAnimation from '../../public/rubiks.json';

export default function InitialLoadingScreen({ onComplete }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-white flex items-center justify-center z-50 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute w-full h-full overflow-hidden">
        {/* Primary blobs */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-500/20 rounded-full filter blur-3xl animate-blob"></div>
        <div className="absolute top-[5%] right-[-15%] w-[600px] h-[600px] bg-purple-500/20 rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] bg-pink-500/20 rounded-full filter blur-3xl animate-blob animation-delay-4000"></div>
        <div className="absolute bottom-[-20%] right-[20%] w-[600px] h-[600px] bg-green-500/20 rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute top-[40%] left-[30%] w-[600px] h-[600px] bg-yellow-500/20 rounded-full filter blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      {/* Content Container */}
      <div className="flex flex-col items-center gap-8">
        {/* Logo */}
        <div className="w-64 h-auto">
          <img src="/skrew.png" alt="SKrew Logo" className="w-full h-full object-contain" />
        </div>

        {/* Rubik's Cube Animation */}
        <div className="w-64 h-64">
          <Lottie
            animationData={rubiksCubeAnimation}
            loop={true}
            autoplay={true}
            style={{ width: '100%', height: '100%' }}
            lottieRef={(ref) => {
              if (ref) {
                ref.setSpeed(0.5);
              }
            }}
          />
        </div>
      </div>
    </div>
  );
} 