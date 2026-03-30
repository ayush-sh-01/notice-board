import { messaging, db, auth } from "./config";
import { getToken, onMessage } from "firebase/messaging";
import { doc, updateDoc } from "firebase/firestore";

// YOUR VAPID KEY from Firebase Console → Cloud Messaging
const VAPID_KEY = "BCJe9jSGUh9q_EugL6rM3OlVVksXSjx126deDO9yLlTxTKORWkIiBMDvBC9aF2klWwY07kXV51kYPsWB6Kqfoig";

// Step 1: Ask permission + get token
export const requestNotificationPermission = async () => {
  try {
    // Ask user to allow notifications
    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
      console.log("Notification permission denied");
      return null;
    }

    // Get unique token for this browser
    const token = await getToken(messaging, { vapidKey: VAPID_KEY });

    if (token) {
      console.log("FCM Token:", token);

      // Save this token in Firestore under current user
      const user = auth.currentUser;
      if (user) {
        await updateDoc(doc(db, "users", user.uid), {
          fcmToken: token
        });
      }

      return token;
    }
  } catch (error) {
    console.error("FCM error:", error);
  }
};

// Step 2: Listen for notifications when app is OPEN
export const onForegroundMessage = (callback) => {
  return onMessage(messaging, (payload) => {
    console.log("Foreground notification:", payload);
    callback(payload);
  });
};