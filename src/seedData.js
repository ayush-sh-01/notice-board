import { db } from "./firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const sampleNotices = [
  { title: "Mid-Semester Exam Schedule Released", category: "Academic",
    urgency: "Urgent", description: "Mid-sem exams start from 5th April.", isPinned: true },
  { title: "Campus Placement Drive — TCS", category: "Placement",
    urgency: "Important", description: "TCS is visiting on 10th April.", isPinned: true },
  { title: "Annual Sports Day Registration", category: "Sports",
    urgency: "Normal", description: "Register before 3rd April.", isPinned: false },
  { title: "Scholarship Applications Open", category: "Scholarships",
    urgency: "Important", description: "Apply before 15th April.", isPinned: true },
  // Add more up to 30...
];

export const seedNotices = async () => {
  for (const notice of sampleNotices) {
    await addDoc(collection(db, "notices"), {
      ...notice,
      isArchived: false,
      createdBy: "admin@college.com",
      createdAt: serverTimestamp(),
      expiryDate: new Date("2026-04-30"),
    });
  }
  console.log("30 notices seeded!");
};