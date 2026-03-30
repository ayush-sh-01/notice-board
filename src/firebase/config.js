// This file connects your React app to Firebase
// Think of this as giving your app the address of the database

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// PASTE YOUR CONFIG HERE (from Firebase Console)
const firebaseConfig = {
  apiKey: "AIzaSyDtg_LMz0d5Cc_M87_IuLWDR8YZWYInL38",
  authDomain: "notice-board-app-b4c92.firebaseapp.com",
  projectId: "notice-board-app-b4c92",
  storageBucket: "notice-board-app-b4c92.firebasestorage.app",
  messagingSenderId: "191098296507",
  appId: "1:191098296507:web:acd216ec72696d71d1719e",
  measurementId: "G-ET4G0XH0B7"
};

// Initialize Firebase (starts the connection)
const app = initializeApp(firebaseConfig);

// Get Firestore (database) and Auth (login) instances
export const db = getFirestore(app);    // db = your database
export const auth = getAuth(app);       // auth = login system

// 🔥 Add this for Push Notifications (FCM)
export const messaging = getMessaging(app);

// export const VAPID_KEY = "BCJe9jSGUh9q_EugL6rM3OlVVksXSjx126deDO9yLlTxTKORWkIiBMDvBC9aF2klWwY07kXV51kYPsWB6Kqfoig";   // ← Paste your copied key here

// export default app;