import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase, ref, push } from "firebase/database";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCTnEw7Mj1JhzBvde2Z-GU5xNeRy7uOsqY",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "skrew-e439c.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "skrew-e439c",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "skrew-e439c.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "332857128134",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:332857128134:web:04fd273934517e1da793c7",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-V3W5YTGHGX",
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || 
    "https://skrew-e439c-default-rtdb.asia-southeast1.firebasedatabase.app",
};

// Initialize Firebase only if it hasn't been initialized
let app;
if (!getApps().length) {
  try {
    app = initializeApp(firebaseConfig);
  } catch (error) {
    console.error("Error initializing Firebase:", error);
    throw error;
  }
} else {
  app = getApps()[0];
}

// Initialize Firebase services
const auth = getAuth(app);
const db = getDatabase(app);

export function logActivity({ user, action, type, name, context, folder, date }) {
  const logRef = ref(db, 'logs');
  return push(logRef, {
    user,
    action,
    type,
    name,
    context,
    folder,
    date: date || new Date().toISOString(),
  });
}

export { auth, db, app };
