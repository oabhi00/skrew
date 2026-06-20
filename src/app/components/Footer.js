"use client";
import React from 'react';
import { auth } from "../firebase";
import { useAuthState } from 'react-firebase-hooks/auth';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [user] = useAuthState(auth);
  
  return (
    <footer className="w-full py-4 px-6 bg-white/5 dark:bg-gray-900/5 backdrop-blur-md border-t border-gray-200/10 dark:border-gray-700/10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col items-center md:items-start">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Made with 
            </span>
            <div className="relative group">
              <span className="text-red-500 text-lg animate-bounce inline-block transition-transform hover:scale-125">♥</span>
              <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap backdrop-blur-sm">
                and lots of chai ☕
              </span>
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              by <a href="https://www.hughjass.in" target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">HughJass Foundation</a>
            </span>
          </div>
          {user && (
            <a 
              href="https://dronerangers.in" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors mt-1 hover:underline"
            >
              For Drone Rangers India Pvt Ltd
            </a>
          )}
        </div>
        
        <div className="text-center md:text-right">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            © {currentYear} <a href="https://www.hughjass.in" target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">HughJass Foundation</a>. All rights reserved.
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
            Spreading joy through inventory management, one item at a time 🎉
          </p>
        </div>
      </div>
    </footer>
  );
} 