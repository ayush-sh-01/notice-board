// This file MUST be in the public folder
// It runs as a background worker in the browser

importScripts("https://www.gstatic.com/firebasejs/10.0.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.0.0/firebase-messaging-compat.js");

// Initialize Firebase inside the service worker
const firebaseConfig = {
  apiKey: "AIzaSyDtg_LMz0d5Cc_M87_IuLWDR8YZWYInL38",
  authDomain: "notice-board-app-b4c92.firebaseapp.com",
  projectId: "notice-board-app-b4c92",
  storageBucket: "notice-board-app-b4c92.firebasestorage.app",
  messagingSenderId: "191098296507",
  appId: "1:191098296507:web:acd216ec72696d71d1719e",
  measurementId: "G-ET4G0XH0B7"
};

const messaging = firebase.messaging();

// This handles notifications when app is in BACKGROUND
messaging.onBackgroundMessage((payload) => {
  console.log("Background notification received:", payload);

  self.registration.showNotification(payload.notification.title, {
    body: payload.notification.body,
    icon: "/logo192.png",
    badge: "/logo192.png"
  });
});